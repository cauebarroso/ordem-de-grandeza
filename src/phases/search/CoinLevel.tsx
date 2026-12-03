import { useEffect, useRef, useState } from 'react'
import { play } from '../../app/sound'
import { useLater } from '../../app/useTicker'
import { Balance } from '../../components/Balance'
import { Speech } from '../../components/Characters'
import { Gauge } from '../../components/Gauge'
import { Icon } from '../../components/Icon'
import { Bench, Debrief, Feedback, LevelLayout, Objective, type Message } from '../../components/Layout'
import type { Gears, LevelProps } from '../../game/types'
import { ceilLog3 } from '../../lib/math'
import { coinAccuse, coinInit, coinWeigh, suspectsOf, type CoinOutcome, type CoinState } from './adversaries'
import type { CoinLevel } from './levels'

type Place = 'table' | 'left' | 'right'
type Tool = Place | 'accuse'

const OUTCOME_TEXT: Record<CoinOutcome, string> = {
  'left-light': 'o prato esquerdo subiu: a falsa está à esquerda',
  'right-light': 'o prato direito subiu: a falsa está à direita',
  balanced: 'equilíbrio: a falsa está fora dos pratos',
}

function CoinStack({ count }: { count: number }) {
  const shown = Math.min(count, 12)
  return (
    <g>
      {Array.from({ length: shown }, (_, k) => {
        const col = k % 4
        const row = Math.floor(k / 4)
        return <ellipse key={k} cx={-27 + col * 18} cy={-6 - row * 9} rx="9" ry="4.5" fill="#d9b25f" stroke="#1f2430" strokeWidth="1.2" />
      })}
      {count > 0 && (
        <text x="0" y="-40" textAnchor="middle" className="balance__count">
          {count}
        </text>
      )}
    </g>
  )
}

export function CoinLevelView({ level, onFinish }: LevelProps<CoinLevel>) {
  const [state, setState] = useState<CoinState>(() => coinInit(level.n))
  const [place, setPlace] = useState<Place[]>(() => Array<Place>(level.n).fill('table'))
  const [tool, setTool] = useState<Tool>('left')
  const [tilt, setTilt] = useState<-1 | 0 | 1>(0)
  const [msg, setMsg] = useState<Message | null>(null)
  const [taunt, setTaunt] = useState<string | null>(null)
  const [over, setOver] = useState(false)
  const painting = useRef(false)
  const later = useLater()

  useEffect(() => {
    const up = () => (painting.current = false)
    window.addEventListener('pointerup', up)
    return () => window.removeEventListener('pointerup', up)
  }, [])

  const suspects = suspectsOf(state)
  const leftCount = place.filter((p) => p === 'left').length
  const rightCount = place.filter((p) => p === 'right').length
  const canWeigh = !over && leftCount > 0 && leftCount === rightCount && state.weighings.length < level.budget

  const finish = (success: boolean, s: CoinState, actualFake: number) => {
    const w = s.weighings.length
    const gears: Gears = !success ? 0 : w <= level.optimal ? 3 : w <= level.optimal + 1 ? 2 : 1
    onFinish({
      success,
      gears,
      headline: success ? (w <= level.optimal ? 'Falsário desmascarado!' : 'Moeda falsa encontrada') : 'Acusação injusta!',
      stats: [
        { label: 'Pesagens', value: String(w), tone: w <= level.optimal ? 'good' : 'neutral' },
        { label: 'Ótimo garantido', value: String(level.optimal) },
        { label: 'Moeda falsa', value: `nº ${actualFake + 1}` },
      ],
      debrief: (
        <Debrief
          happened={
            <ol className="trail">
              {s.weighings.map((x, k) => (
                <li key={k}>
                  {x.left.length} × {x.right.length} moedas — {OUTCOME_TEXT[x.outcome]} · suspeitas: {x.suspectsBefore} → {x.suspectsAfter}
                </li>
              ))}
              {!success && <li className="bad">Você acusou sem certeza: ainda havia {suspectsOf(s).length} suspeitas, e o Duende escolheu outra.</li>}
            </ol>
          }
          why={
            <p>
              Cada pesagem tem <b>três</b> resultados. Dividindo as suspeitas em três grupos iguais (dois nos pratos, um na mesa), qualquer resposta
              deixa só um terço: 27 → 9 → 3 → 1. Com k pesagens distinguem-se no máximo 3ᵏ casos, então são necessárias ⌈log₃ n⌉ ={' '}
              {ceilLog3(level.n)} pesagens — e o Duende garante que nenhuma estratégia faz por menos. Dividir ao meio desperdiça o resultado
              "equilíbrio".
            </p>
          }
          concept={
            <p>
              Divisão e conquista em três partes: T(n) = T(n/3) + 1 ⇒ T(n) = ⌈log₃ n⌉. Como log₃ n = log₂ n / log₂ 3, a base do logaritmo só muda
              uma constante: ainda é <span className="math">Θ(log n)</span>, como a busca binária.
            </p>
          }
        />
      ),
    })
  }

  const paint = (k: number) => {
    if (over) return
    if (tool === 'accuse') return accuse(k)
    if (place[k] === tool) return
    setPlace((pl) => pl.map((p, i) => (i === k ? (tool as Place) : p)))
    play('coin')
  }

  const accuse = (k: number) => {
    const r = coinAccuse(state, k)
    setOver(true)
    if (r.correct) {
      play('good')
      setTaunt('Argh! Era essa mesmo. Não sobrou outra possibilidade.')
      setMsg({ tone: 'good', text: `Moeda ${k + 1} é a falsa!` })
      later(() => finish(true, state, k), 900)
    } else {
      play('bad')
      setTaunt(`Errou! Eu decidi que a falsa é a moeda ${r.actualFake + 1}. Ela também era suspeita — você não tinha certeza.`)
      setMsg({ tone: 'bad', text: 'Acusação sem certeza é derrota.' })
      later(() => finish(false, state, r.actualFake), 1400)
    }
  }

  const weigh = () => {
    if (!canWeigh) return
    const left = place.flatMap((p, i) => (p === 'left' ? [i] : []))
    const right = place.flatMap((p, i) => (p === 'right' ? [i] : []))
    const s = coinWeigh(state, left, right)
    setState(s)
    const last = s.weighings[s.weighings.length - 1]
    setTilt(last.outcome === 'left-light' ? 1 : last.outcome === 'right-light' ? -1 : 0)
    play('weigh')
    setMsg({ tone: 'info', text: `Pesagem ${s.weighings.length}: ${OUTCOME_TEXT[last.outcome]}. Restam ${last.suspectsAfter} suspeitas.` })
    setTaunt(
      last.suspectsAfter * 3 <= last.suspectsBefore
        ? 'Hmpf. Qualquer resultado me deixava com um terço. Escolhi um.'
        : `Escolhi o resultado que deixa mais suspeitas: ${last.suspectsAfter}.`,
    )
    if (s.weighings.length >= level.budget && suspectsOf(s).length > 1) {
      setOver(true)
      play('bad')
      later(() => finish(false, s, suspectsOf(s)[0]), 1200)
    }
  }

  const clearPans = () => {
    setPlace((pl) => pl.map(() => 'table'))
    setTilt(0)
  }

  const one = suspects.length === 1

  const stage = (
    <>
      <Bench label="Balança de pratos">
        <div className="coin-balance">
          <Balance
            tilt={tilt}
            left={<CoinStack count={leftCount} />}
            right={<CoinStack count={rightCount} />}
            leftLabel="prato esquerdo"
            rightLabel="prato direito"
            height={230}
          />
        </div>
      </Bench>
      <Bench label="Mesa de moedas">
        <div className="tools" role="radiogroup" aria-label="Ferramenta">
          {(
            [
              ['left', 'Prato esquerdo'],
              ['right', 'Prato direito'],
              ['table', 'Mesa'],
              ['accuse', 'Acusar'],
            ] as [Tool, string][]
          ).map(([t, label]) => (
            <button
              key={t}
              role="radio"
              aria-checked={tool === t}
              className={`tool tool--${t}${tool === t ? ' tool--on' : ''}`}
              onClick={() => setTool(t)}
              disabled={over}
              data-testid={`tool-${t}`}
            >
              {label}
            </button>
          ))}
          <span className="muted tools__hint">Escolha a ferramenta e clique (ou arraste) sobre as moedas.</span>
        </div>
        <div className="coins" onPointerLeave={() => (painting.current = false)}>
          {place.map((p, k) => (
            <button
              key={k}
              className={`coin coin--${p}${state.suspect[k] ? '' : ' coin--genuine'}${one && state.suspect[k] ? ' coin--last' : ''}`}
              onPointerDown={(e) => {
                e.preventDefault()
                painting.current = true
                paint(k)
              }}
              onPointerEnter={() => painting.current && paint(k)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && paint(k)}
              disabled={over}
              aria-label={`Moeda ${k + 1}: ${p === 'table' ? 'na mesa' : p === 'left' ? 'no prato esquerdo' : 'no prato direito'}${state.suspect[k] ? ', suspeita' : ', verdadeira'}`}
              data-testid={`coin-${k + 1}`}
            >
              <span>{k + 1}</span>
              {!state.suspect[k] && <Icon name="check" size={12} />}
            </button>
          ))}
        </div>
      </Bench>
    </>
  )

  const side = (
    <>
      <Objective text={level.objective} />
      <div className="panel" style={{ display: 'grid', gap: 10 }}>
        <Gauge label="Pesagens" used={state.weighings.length} budget={level.budget} target={level.optimal} note={`Ótimo garantido: ${level.optimal}`} />
        <div className="coin-counts">
          <span className="chip chip--brass" data-testid="suspects">
            Suspeitas: {suspects.length}
          </span>
          <span className="chip">Esq.: {leftCount}</span>
          <span className="chip">Dir.: {rightCount}</span>
        </div>
        <button className="btn btn--primary btn--block" onClick={weigh} disabled={!canWeigh} data-testid="weigh">
          <Icon name="scale" size={18} /> Pesar
        </button>
        {leftCount !== rightCount && <p className="muted" style={{ fontSize: 13.5 }}>Os pratos precisam ter o mesmo número de moedas.</p>}
        <div className="btn-row">
          <button className="btn btn--small" onClick={clearPans} disabled={over}>
            Esvaziar pratos
          </button>
          {one && !over && (
            <button className="btn btn--small btn--good" onClick={() => accuse(suspects[0])} data-testid="accuse-last">
              Acusar a moeda {suspects[0] + 1}
            </button>
          )}
        </div>
      </div>
      {taunt && <Speech who="duende" compact>{taunt}</Speech>}
      <Feedback msg={msg} />
    </>
  )

  return <LevelLayout stage={stage} side={side} />
}
