import { useState } from 'react'
import { play } from '../../app/sound'
import { useLater } from '../../app/useTicker'
import { Icon } from '../../components/Icon'
import { Bench, Debrief, Feedback, LevelLayout, Objective, type Message } from '../../components/Layout'
import type { Gears, LevelProps } from '../../game/types'
import { fmtInt } from '../../lib/format'
import type { VaultLevel } from './levels'
import { bruteForceTries, clauseLit, configIndex, LEVER_NAMES, literalHolds, litCount } from './sat'

export function VaultDoor({ open, lit, total }: { open: boolean; lit: number; total: number }) {
  return (
    <svg viewBox="0 0 220 220" className={`vault-door${open ? ' vault-door--open' : ''}`} role="img" aria-label={open ? 'Cofre aberto' : `Cofre fechado: ${lit} de ${total} lâmpadas acesas`}>
      <rect x="6" y="6" width="208" height="208" rx="14" fill="#474c58" stroke="#1f2430" strokeWidth="3" />
      <g className="vault-door__wheel">
        <circle cx="110" cy="110" r="86" fill="#8c97a6" stroke="#1f2430" strokeWidth="3" />
        <circle cx="110" cy="110" r="70" fill="none" stroke="#1f2430" strokeWidth="1.5" strokeDasharray="3 5" />
        {Array.from({ length: 8 }, (_, k) => (
          <circle key={k} cx={110 + 78 * Math.cos((k * Math.PI) / 4)} cy={110 + 78 * Math.sin((k * Math.PI) / 4)} r="5" fill="#d9b25f" stroke="#1f2430" strokeWidth="1.5" />
        ))}
        <g stroke="#1f2430" strokeWidth="7" strokeLinecap="round">
          <path d="M110 62 V 158 M62 110 H 158" />
        </g>
        <circle cx="110" cy="110" r="18" fill="#d9b25f" stroke="#1f2430" strokeWidth="3" />
      </g>
      <text x="110" y="208" textAnchor="middle" className="vault-door__count">
        {open ? 'ABERTO' : `${lit}/${total}`}
      </text>
    </svg>
  )
}

export function VaultLevelView({ level, onFinish }: LevelProps<VaultLevel>) {
  const [up, setUp] = useState<boolean[]>(() => Array<boolean>(level.n).fill(false))
  const [visited, setVisited] = useState<Set<number>>(() => new Set([0]))
  const [msg, setMsg] = useState<Message | null>(null)
  const [open, setOpen] = useState(false)
  const later = useLater()

  const lit = litCount(level.clauses, up)
  const total = level.clauses.length
  const space = 2 ** level.n

  const flip = (k: number) => {
    if (open) return
    const next = up.map((v, i) => (i === k ? !v : v))
    setUp(next)
    play('lever')
    const idx = configIndex(next)
    const seen = new Set(visited)
    seen.add(idx)
    setVisited(seen)
    const nowLit = litCount(level.clauses, next)
    if (nowLit === total) {
      setOpen(true)
      play('success')
      setMsg({ tone: 'good', text: 'Todas as lâmpadas acesas: o cofre abriu!' })
      const tries = seen.size
      const gears: Gears = tries <= level.gearLimits[0] ? 3 : tries <= level.gearLimits[1] ? 2 : 1
      const brute = bruteForceTries(level.n, level.clauses)
      later(
        () =>
          onFinish({
            success: true,
            gears,
            headline: 'Cofre aberto!',
            stats: [
              { label: 'Configurações testadas', value: fmtInt(tries), tone: tries <= level.gearLimits[0] ? 'good' : 'neutral' },
              { label: 'Possíveis (2ⁿ)', value: fmtInt(space) },
              { label: 'Força bruta (ordem binária)', value: fmtInt(brute) },
              { label: 'Verificar 1 configuração', value: `≤ ${fmtInt(level.clauses.reduce((a, c) => a + c.length, 0))} op.` },
            ],
            debrief: (
              <Debrief
                happened={
                  <p>
                    Você abriu o cofre testando {fmtInt(tries)} configuraç{tries === 1 ? 'ão' : 'ões'} de {fmtInt(space)} possíveis. Solução:{' '}
                    <b>{next.map((v, i) => `${LEVER_NAMES[i]}${v ? '↑' : '↓'}`).join(' ')}</b>.
                  </p>
                }
                why={
                  <>
                    <p>
                      <b>Verificar é fácil:</b> para saber se uma configuração abre o cofre, basta olhar cada lâmpada — no máximo{' '}
                      {level.clauses.reduce((a, c) => a + c.length, 0)} condições. Isso cresce de forma polinomial (linear) no tamanho do cofre.
                    </p>
                    <p style={{ marginTop: 6 }}>
                      <b>Encontrar é outra história:</b> com n alavancas há 2ⁿ configurações. A força bruta em ordem binária testaria{' '}
                      {fmtInt(brute)} até abrir este cofre — e {fmtInt(space)} no pior caso. Seu raciocínio (lâmpadas com poucas condições forçam
                      escolhas) é a ideia dos resolvedores SAT modernos, mas nenhum algoritmo conhecido garante tempo polinomial para TODO cofre.
                    </p>
                  </>
                }
                concept={
                  <p>
                    SAT: dada uma fórmula em forma normal conjuntiva (lâmpadas = cláusulas "ou"; cofre = "e" de todas), existe atribuição que a
                    satisfaz? É um <b>problema de decisão</b> (resposta sim/não) e está em <b>NP</b>: uma resposta "sim" tem certificado (a
                    configuração) verificável em tempo polinomial.
                  </p>
                }
              />
            ),
          }),
        1400,
      )
    }
  }

  const stage = (
    <div className="vault-grid">
      <Bench label="Lâmpadas do cofre" className="vault-lamps">
        <div className="lamps" data-testid="lamps">
          {level.clauses.map((c, k) => {
            const on = clauseLit(c, up)
            return (
              <div key={k} className={`lamp${on ? ' lamp--on' : ''}`} data-testid={`lamp-${k + 1}`} aria-label={`Lâmpada ${k + 1} ${on ? 'acesa' : 'apagada'}`}>
                <span className="lamp__bulb" aria-hidden>
                  <svg viewBox="0 0 24 24" width="26" height="26">
                    <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z" />
                  </svg>
                </span>
                <span className="lamp__plate">
                  {c.map((l, i) => {
                    const holds = literalHolds(l, up)
                    return (
                      <span key={i} className="lamp__cond-wrap">
                        {i > 0 && <span className="lamp__or">ou</span>}
                        <span className={`lamp__cond${holds ? ' lamp__cond--ok' : ''}`}>
                          {LEVER_NAMES[Math.abs(l) - 1]}
                          {l > 0 ? '↑' : '↓'}
                        </span>
                      </span>
                    )
                  })}
                </span>
              </div>
            )
          })}
        </div>
      </Bench>
      <Bench label="Porta" className="vault-door-bench">
        <VaultDoor open={open} lit={lit} total={total} />
      </Bench>
      <Bench label="Alavancas" className="vault-levers">
        <div className="levers-row">
          {up.map((v, k) => (
            <button
              key={k}
              className={`lever-switch${v ? ' lever-switch--up' : ''}`}
              onClick={() => flip(k)}
              disabled={open}
              aria-pressed={v}
              aria-label={`Alavanca ${LEVER_NAMES[k]}: ${v ? 'para cima' : 'para baixo'}`}
              data-testid={`lever-${LEVER_NAMES[k]}`}
            >
              <span className="lever-switch__slot">
                <span className="lever-switch__handle" />
              </span>
              <span className="lever-switch__name">
                {LEVER_NAMES[k]}
                {v ? '↑' : '↓'}
              </span>
            </button>
          ))}
        </div>
      </Bench>
    </div>
  )

  const side = (
    <>
      <Objective text={level.objective} />
      <div className="panel" style={{ display: 'grid', gap: 8 }}>
        <div className="btn-row">
          <span className="chip chip--brass" data-testid="lit-count">
            <Icon name="hint" size={15} /> Acesas: {lit} / {total}
          </span>
          <span className="chip" data-testid="tries">
            Testadas: {visited.size}
          </span>
        </div>
        <p className="muted" style={{ fontSize: 13.5 }}>
          {level.n} alavancas → 2<sup>{level.n}</sup> = {fmtInt(space)} configurações possíveis. Cada configuração nova que você monta conta como um
          teste.
        </p>
      </div>
      <Feedback msg={msg} />
    </>
  )

  return <LevelLayout stage={stage} side={side} />
}
