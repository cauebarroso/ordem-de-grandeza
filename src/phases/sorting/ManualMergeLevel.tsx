import { useState } from 'react'
import { play } from '../../app/sound'
import { useLater } from '../../app/useTicker'
import { Balance } from '../../components/Balance'
import { Icon } from '../../components/Icon'
import { Bench, Debrief, Feedback, LevelLayout, Objective, type Message } from '../../components/Layout'
import type { Gears, LevelProps } from '../../game/types'
import { manualDone, manualInit, manualMove, manualWeigh, revealWeights, type ManualState } from './merge'
import type { ManualMergeLevel } from './levels'

function CrateSvg({ label }: { label: string }) {
  return (
    <g>
      <rect x="-22" y="-38" width="44" height="38" rx="4" fill="#c99b4d" stroke="#1f2430" strokeWidth="2" />
      <path d="M-22 -26 H 22 M -22 -12 H 22" stroke="#82590f" strokeWidth="1.5" />
      <text y="-14" textAnchor="middle" className="balance__crate">
        {label}
      </text>
    </g>
  )
}

export function ManualMergeLevelView({ level, onFinish }: LevelProps<ManualMergeLevel>) {
  const [s, setS] = useState<ManualState>(() => manualInit(level.sizeA, level.sizeB, level.seed))
  const [prediction, setPrediction] = useState<number | null>(null)
  const [predInput, setPredInput] = useState('')
  const [msg, setMsg] = useState<Message | null>(null)
  const [done, setDone] = useState(false)
  const later = useLater()

  const label = (c: number) => (c < level.sizeA ? `A${c + 1}` : `B${c - level.sizeA + 1}`)
  const worst = level.sizeA + level.sizeB - 1

  const finish = (st: ManualState) => {
    setDone(true)
    const right = prediction === worst
    const clean = st.mistakes === 0
    const gears: Gears = right && clean ? 3 : right || clean ? 2 : 1
    const w = revealWeights(st.out, level.seed)
    later(
      () =>
        onFinish({
          success: true,
          gears,
          headline: clean ? 'Fusão impecável!' : 'Fila ordenada',
          stats: [
            { label: 'Pesagens', value: String(st.comparisons) },
            { label: 'Sua previsão', value: String(prediction), tone: right ? 'good' : 'bad' },
            { label: 'Pior caso', value: `${level.sizeA} + ${level.sizeB} − 1 = ${worst}` },
            { label: 'Erros', value: String(st.mistakes), tone: clean ? 'good' : 'bad' },
          ],
          debrief: (
            <Debrief
              happened={
                <>
                  <p>Pesos revelados, na ordem da saída:</p>
                  <div className="reveal">
                    {st.out.map((c) => (
                      <span key={c} className="chip">
                        {label(c)} · {w[c]} kg
                      </span>
                    ))}
                  </div>
                </>
              }
              why={
                <p>
                  A caixa mais leve que falta só pode estar no topo de uma das pilhas — por isso basta comparar as cabeças. Cada pesagem põe uma
                  caixa na saída; quando uma pilha acaba, o resto da outra já está em ordem e sai sem pesagens. O Duende intercalou as pilhas até o
                  fim, forçando o pior caso: a + b − 1 = {worst} pesagens. (No melhor caso, se uma pilha inteira fosse mais leve, bastariam{' '}
                  {Math.min(level.sizeA, level.sizeB)}.)
                </p>
              }
              concept={
                <>
                  <p>
                    Intercalar duas sequências ordenadas de tamanhos a e b custa no máximo a + b − 1 comparações: <span className="math">Θ(a + b)</span>.
                    É o passo de "conquista" do merge sort.
                  </p>
                  <pre className="code" style={{ marginTop: 8 }}>
                    {'INTERCALA(A, B)\n  enquanto A e B não vazias\n      se A[topo] ≤ B[topo]: mova A[topo] para S   ▷ 1 comparação\n      senão: mova B[topo] para S\n  mova o restante (sem comparações)'}
                  </pre>
                </>
              }
            />
          ),
        }),
      700,
    )
  }

  const weigh = () => {
    if (prediction === null || done) return
    const r = manualWeigh(s)
    if (!r.ok) {
      setMsg({
        tone: 'brass',
        text: r.reason === 'empty' ? 'Uma pilha acabou: o resto da outra já está em ordem. Mova sem pesar!' : 'Você já pesou estas cabeças. Mova a mais leve.',
      })
      return
    }
    play('weigh')
    setS(r.state)
    const lighter = r.state.weighed!.lighter
    setMsg({ tone: 'info', text: `A balança indica: ${label(lighter)} é mais leve. Mova-a para a saída.` })
  }

  const move = (crate: number) => {
    if (prediction === null || done) return
    const r = manualMove(s, crate)
    setS(r.state)
    if (!r.ok) {
      play('bad')
      const text =
        r.reason === 'not-head'
          ? 'Só as caixas do topo podem sair: as de baixo são mais pesadas que a do topo da mesma pilha.'
          : r.reason === 'unknown'
            ? 'Sem pesar, você não sabe qual cabeça é a mais leve. Pese antes!'
            : 'Fora de ordem! A balança mostrou que a outra cabeça é mais leve.'
      setMsg({ tone: 'bad', text })
      return
    }
    play('clack')
    setMsg(null)
    if (manualDone(r.state)) finish(r.state)
  }

  const tilt: -1 | 0 | 1 = s.weighed ? (s.weighed.lighter === s.weighed.x ? 1 : -1) : 0

  const stack = (crates: number[], name: string) => (
    <div className="stack">
      <span className="stack__name">Pilha {name}</span>
      <div className="stack__col">
        {crates.length === 0 && <span className="stack__empty">vazia</span>}
        {crates.map((c, k) => (
          <button
            key={c}
            className={`crate${k === 0 ? ' crate--head' : ''}${s.weighed?.lighter === c ? ' crate--light' : ''}`}
            onClick={() => move(c)}
            disabled={prediction === null || done}
            data-testid={`crate-${label(c)}`}
          >
            {label(c)}
          </button>
        ))}
      </div>
    </div>
  )

  const stage = (
    <>
      <div className="merge-stage">
        {stack(s.a, 'A')}
        <Bench label="Balança" className="merge-balance">
          <Balance
            tilt={tilt}
            left={s.weighed ? <CrateSvg label={label(s.weighed.x)} /> : null}
            right={s.weighed ? <CrateSvg label={label(s.weighed.y)} /> : null}
            leftLabel="cabeça de A"
            rightLabel="cabeça de B"
          />
        </Bench>
        {stack(s.b, 'B')}
      </div>
      <Bench label="Saída ordenada (mais leve → mais pesada)">
        <div className="out-row" data-testid="output">
          {s.out.length === 0 && <span className="muted">nenhuma caixa ainda</span>}
          {s.out.map((c) => (
            <span key={c} className="crate crate--out">
              {label(c)}
            </span>
          ))}
        </div>
      </Bench>
    </>
  )

  const side = (
    <>
      <Objective text={level.objective} />
      {prediction === null ? (
        <div className="panel" data-testid="predict-panel">
          <span className="eyebrow">Antes de começar</span>
          <p style={{ fontWeight: 600, margin: '4px 0 8px' }}>
            No pior caso, quantas pesagens são necessárias para fundir {level.sizeA} + {level.sizeB} caixas?
          </p>
          <div className="btn-row" style={{ flexWrap: 'nowrap' }}>
            <input
              className="input"
              inputMode="numeric"
              value={predInput}
              onChange={(e) => setPredInput(e.target.value.replace(/\D/g, ''))}
              onKeyDown={(e) => e.key === 'Enter' && predInput && setPrediction(Number(predInput))}
              data-testid="merge-predict-input"
            />
            <button className="btn btn--primary" disabled={!predInput} onClick={() => setPrediction(Number(predInput))} data-testid="merge-predict-submit">
              Prever
            </button>
          </div>
        </div>
      ) : (
        <div className="panel" style={{ display: 'grid', gap: 10 }}>
          <div className="merge-counts">
            <span className="chip chip--brass">Pesagens: {s.comparisons}</span>
            <span className="chip">Previsão: {prediction}</span>
            <span className={`chip ${s.mistakes ? 'chip--bad' : 'chip--good'}`}>Erros: {s.mistakes}</span>
          </div>
          <button className="btn btn--primary btn--block" onClick={weigh} disabled={done} data-testid="weigh-heads">
            <Icon name="scale" size={18} /> Pesar as cabeças
          </button>
          <p className="muted" style={{ fontSize: 13.5 }}>
            Depois de pesar, clique na caixa mais leve (no topo de uma pilha) para movê-la à saída.
          </p>
        </div>
      )}
      <Feedback msg={msg} />
    </>
  )

  return <LevelLayout stage={stage} side={side} />
}
