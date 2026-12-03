import { useMemo, useState } from 'react'
import { play } from '../../app/sound'
import { useLater, useTicker } from '../../app/useTicker'
import { Speech } from '../../components/Characters'
import { Icon } from '../../components/Icon'
import { Bench, Debrief, Feedback, LevelLayout, Objective, type Message } from '../../components/Layout'
import type { Gears, LevelProps } from '../../game/types'
import { fmtDuration, fmtInt, fmtSci, superscript } from '../../lib/format'
import type { CertificateLevel } from './levels'
import { forgedCertificate, maxLeversWithin, plantedVault, verifyCertificate } from './sat'

interface Check {
  ops: number
  ok: boolean
  failedAt: number | null
}

function ClassesDiagram() {
  return (
    <svg viewBox="0 0 520 230" className="classes" role="img" aria-label="Diagrama: P dentro de NP; NP-completos dentro de NP, fora de P, supondo P diferente de NP">
      <ellipse cx="260" cy="118" rx="236" ry="104" className="classes__np" />
      <ellipse cx="170" cy="126" rx="110" ry="66" className="classes__p" />
      <ellipse cx="398" cy="118" rx="80" ry="58" className="classes__npc" />
      <text x="260" y="40" textAnchor="middle" className="classes__title">
        NP — verificável em tempo polinomial
      </text>
      <text x="170" y="118" textAnchor="middle" className="classes__label">
        P
      </text>
      <text x="170" y="142" textAnchor="middle" className="classes__small">
        busca, ordenação, agenda
      </text>
      <text x="170" y="158" textAnchor="middle" className="classes__small">
        (versões de decisão)
      </text>
      <text x="398" y="112" textAnchor="middle" className="classes__label classes__label--sm">
        NP-completos
      </text>
      <text x="398" y="134" textAnchor="middle" className="classes__small">
        SAT, 3-coloração,
      </text>
      <text x="398" y="150" textAnchor="middle" className="classes__small">
        caixeiro (decisão)…
      </text>
    </svg>
  )
}

export function CertificateLevelView({ level, onFinish }: LevelProps<CertificateLevel>) {
  const vault = useMemo(() => plantedVault(level.bigN, level.bigM, level.seed), [level.bigN, level.bigM, level.seed])
  const certs = useMemo(() => [vault.secret, forgedCertificate(vault.clauses, vault.secret, level.seed + 1)], [vault, level.seed])
  const [active, setActive] = useState<number | null>(null)
  const [progress, setProgress] = useState(0)
  const [checks, setChecks] = useState<(Check | null)[]>([null, null])
  const [n, setN] = useState(30)
  const [answers, setAnswers] = useState<number[]>([])
  const [msg, setMsg] = useState<Message | null>(null)
  const [done, setDone] = useState(false)
  const ticker = useTicker()
  const later = useLater()
  const answer = maxLeversWithin(level.budgetSeconds, level.rate)
  const partB = checks.every(Boolean)

  const verify = (k: number) => {
    if (ticker.running || checks[k]) return
    const r = verifyCertificate(vault.clauses, certs[k])
    const upto = r.ok ? vault.clauses.length : r.failedAt! + 1
    setActive(k)
    setProgress(0)
    const frames = Math.ceil(upto / 4)
    ticker.run(
      frames,
      22,
      (f) => {
        setProgress(Math.min(upto, (f + 1) * 4))
        if (f % 6 === 0) play('tick')
      },
      () => {
        setProgress(upto)
        setChecks((c) => c.map((x, i) => (i === k ? r : x)))
        play(r.ok ? 'good' : 'bad')
        setMsg(
          r.ok
            ? { tone: 'good', text: `Certificado ${k + 1} é válido: ${vault.clauses.length} lâmpadas acesas, verificadas com ${fmtInt(r.ops)} operações.` }
            : {
                tone: 'bad',
                text: `Certificado ${k + 1} é falso: a lâmpada ${r.failedAt! + 1} ficou apagada. A verificação parou ali, depois de ${fmtInt(r.ops)} operações.`,
              },
        )
      },
    )
  }

  const seconds = (k: number) => 2 ** k / level.rate

  const submit = () => {
    if (done || !partB) return
    const tries = [...answers, n]
    setAnswers(tries)
    if (n === answer) {
      setDone(true)
      play('success')
      setMsg({ tone: 'good', text: `Exato: com ${answer} alavancas a força bruta leva ${fmtDuration(seconds(answer))}; com ${answer + 1}, ${fmtDuration(seconds(answer + 1))}.` })
      const gears: Gears = tries.length === 1 ? 3 : tries.length === 2 ? 2 : 1
      later(
        () =>
          onFinish({
            success: true,
            gears,
            headline: 'Você chegou ao limite da força bruta',
            stats: [
              { label: 'Maior cofre em 1 h', value: `${answer} alavancas`, tone: 'good' },
              { label: 'Respostas', value: String(tries.length) },
              { label: 'Verificar certificado', value: `${fmtInt(checks[0]!.ops)} op.` },
              { label: '100 alavancas', value: fmtDuration(seconds(100)) },
            ],
            debrief: (
              <Debrief
                happened={
                  <p>
                    Conferir o certificado do Grande Cofre custou {fmtInt(checks[0]!.ops)} operações — instantâneo. Encontrar a combinação por
                    força bruta, a 10⁹ testes por segundo, só cabe em 1 hora até {answer} alavancas: cada alavanca a mais <b>dobra</b> o tempo. Com 100
                    alavancas seriam {fmtDuration(seconds(100))} — milhares de vezes a idade do universo.
                  </p>
                }
                why={
                  <>
                    <p>
                      Para problemas como SAT, uma resposta "sim" vem com um <b>certificado</b> que se verifica em tempo polinomial — isso define a
                      classe <b>NP</b>. A classe <b>P</b> reúne os problemas que se <b>resolvem</b> em tempo polinomial; todo problema de P está em NP
                      (P ⊆ NP). Ninguém sabe se P = NP: é o problema em aberto mais famoso da Computação, um dos Problemas do Milênio do Clay
                      Mathematics Institute.
                    </p>
                    <p style={{ marginTop: 6 }}>
                      SAT é <b>NP-completo</b> (Teorema de Cook–Levin, 1971/1973): todo problema de NP se reduz a ele em tempo polinomial. Por isso,
                      um algoritmo polinomial para SAT resolveria todos os problemas de NP — e provaria P = NP. Karp (1972) mostrou, por reduções, que
                      21 problemas clássicos (como a 3-coloração e o caixeiro-viajante, em versão de decisão) são NP-completos.
                    </p>
                  </>
                }
                extra={
                  <section>
                    <h4>O mapa das classes (supondo P ≠ NP, o que ninguém provou)</h4>
                    <ClassesDiagram />
                    <p className="muted" style={{ fontSize: 13.5 }}>
                      Formalmente, P e NP são classes de <b>problemas de decisão</b> (resposta sim/não); "busca" ou "ordenação" aparecem aqui por meio
                      de suas versões de decisão. Cuidado: NP <b>não</b> significa "não polinomial" — significa "polinomial não determinístico". E "NP-completo" fala do pior
                      caso e do crescimento: cofres pequenos são fáceis, e resolvedores SAT modernos abrem muitos cofres grandes na prática, mas
                      nenhum garante tempo polinomial para todos.
                    </p>
                  </section>
                }
                concept={
                  <p>
                    Verificar: <span className="math">O(m)</span> para m lâmpadas. Força bruta: <span className="math">O(2ⁿ · m)</span>. Exponencial
                    contra polinomial: com 2ⁿ, aumentar n em 10 multiplica o tempo por 2¹⁰ = 1024.
                  </p>
                }
              />
            ),
          }),
        1200,
      )
    } else {
      play('bad')
      const t = seconds(n)
      setMsg({
        tone: 'bad',
        text:
          n > answer ? (
            <>
              Com {n} alavancas são 2{superscript(n)} ≈ {fmtSci(2 ** n)} testes: {fmtDuration(t)}. Passa de 1 hora.
            </>
          ) : (
            <>
              Com {n} alavancas: {fmtDuration(t)}. Ainda sobra tempo — dá para ir mais longe.
            </>
          ),
      })
    }
  }

  const table = [20, 30, 40, 50, 60, 80, 100]

  const stage = (
    <>
      <Bench label={`Grande Cofre: ${level.bigN} alavancas, ${level.bigM} lâmpadas`}>
        <div className="cert-row">
          {certs.map((c, k) => {
            const ck = checks[k]
            return (
              <div key={k} className={`cert${ck ? (ck.ok ? ' cert--ok' : ' cert--bad') : ''}`}>
                <div className="cert__head">
                  <strong>Certificado {k + 1}</strong>
                  {ck && <span className={`chip ${ck.ok ? 'chip--good' : 'chip--bad'}`}>{ck.ok ? 'válido' : 'falso'}</span>}
                </div>
                <code className="cert__bits" aria-label="Configuração das 40 alavancas (1 = cima, 0 = baixo)">
                  {c
                    .map((v) => (v ? '1' : '0'))
                    .join('')
                    .replace(/(.{10})/g, '$1 ')
                    .trim()}
                </code>
                <span className="muted" style={{ fontSize: 12 }}>
                  1 = alavanca para cima · 0 = para baixo
                </span>
                <button className="btn btn--small" onClick={() => verify(k)} disabled={ticker.running || Boolean(ck)} data-testid={`verify-${k + 1}`}>
                  <Icon name="check" size={16} /> Verificar
                </button>
              </div>
            )
          })}
        </div>
        <div className="big-lamps" aria-label="Lâmpadas do Grande Cofre">
          {vault.clauses.map((_, i) => {
            const ck = active !== null ? checks[active] : null
            const isFail = Boolean(ck && !ck.ok && ck.failedAt === i)
            const live = active !== null && i < progress && !isFail
            return <span key={i} className={`big-lamp${live ? ' big-lamp--on' : ''}${isFail ? ' big-lamp--fail' : ''}`} />
          })}
        </div>
        <p className="muted" style={{ fontSize: 13.5, marginTop: 6 }}>
          Verificação: lâmpada por lâmpada, até 3 condições cada — no máximo {fmtInt(3 * level.bigM)} operações.
        </p>
      </Bench>
      <Bench label="Quanto custa ENCONTRAR sem certificado?" className={partB ? '' : 'bench--locked'}>
        <div className="scale">
          <div className="scale__lever">
            <label className="field">
              <span className="field__label">
                Alavancas do cofre: <b data-testid="n-value">{n}</b>
              </span>
              <input
                type="range"
                className="slider"
                min={10}
                max={100}
                value={n}
                disabled={!partB || done}
                onChange={(e) => setN(Number(e.target.value))}
                aria-label="Número de alavancas"
                data-testid="n-slider"
              />
            </label>
            <div className="scale__readout">
              <span>
                Configurações: 2{superscript(n)} ≈ <b>{fmtSci(2 ** n)}</b>
              </span>
              <span>
                Força bruta (10⁹/s): <b className={seconds(n) > level.budgetSeconds ? 'bad' : 'good'}>{fmtDuration(seconds(n))}</b>
              </span>
              <span>
                Verificar um certificado: <b>≈ {fmtInt(3 * 4 * n)} op.</b> (instantâneo)
              </span>
            </div>
          </div>
          <table className="table table--compact scale__table">
            <thead>
              <tr>
                <th className="num">n</th>
                <th className="num">2ⁿ</th>
                <th className="num">força bruta</th>
              </tr>
            </thead>
            <tbody>
              {table.map((k) => (
                <tr key={k} className={k === n ? 'row--ok' : ''}>
                  <td className="num">{k}</td>
                  <td className="num">{fmtSci(2 ** k)}</td>
                  <td className="num">{fmtDuration(seconds(k))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Bench>
    </>
  )

  const side = (
    <>
      <Objective text={level.objective} />
      {!partB ? (
        <Speech who="duende" compact>
          Abri o Grande Cofre! Tome dois certificados — confira se quiser. Hehe… duvido que um deles seja verdadeiro. Ou será que é?
        </Speech>
      ) : (
        <div className="panel" style={{ display: 'grid', gap: 10 }} data-testid="scale-panel">
          <span className="eyebrow">Pergunta da Ordem</span>
          <p style={{ fontWeight: 600 }}>
            Qual o MAIOR número de alavancas que a força bruta garante abrir em até 1 hora (10⁹ configurações por segundo)?
          </p>
          <button className="btn btn--primary btn--block" onClick={submit} disabled={done} data-testid="submit-n">
            Responder: {n} alavancas
          </button>
          {answers.length > 0 && <p className="muted">Tentativas: {answers.join(', ')}</p>}
        </div>
      )}
      <Feedback msg={msg} />
    </>
  )

  return <LevelLayout stage={stage} side={side} />
}
