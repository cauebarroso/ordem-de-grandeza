import { useState } from 'react'
import { play } from '../../app/sound'
import { useLater, useTicker } from '../../app/useTicker'
import { Balance } from '../../components/Balance'
import { Gauge } from '../../components/Gauge'
import { Icon } from '../../components/Icon'
import { Bench, Debrief, Feedback, LevelLayout, Objective, type Message } from '../../components/Layout'
import type { Gears, LevelProps } from '../../game/types'
import { clamp } from '../../lib/math'
import { crateLabel, mergeCost, optimalMergeCost, planInit, planMerge, revealWeights, sequentialMergeCost, type MergeStep, type PlanState } from './merge'
import { MergeTree } from './MergeTree'
import type { MergePlanLevel } from './levels'

function SmallCrate({ label }: { label: string }) {
  return (
    <g>
      <rect x="-20" y="-34" width="40" height="34" rx="4" fill="#c99b4d" stroke="#1f2430" strokeWidth="2" />
      <text y="-12" textAnchor="middle" className="balance__crate">
        {label}
      </text>
    </g>
  )
}

export function MergePlanLevelView({ level, onFinish }: LevelProps<MergePlanLevel>) {
  const [state, setState] = useState<PlanState>(() => planInit(level.sizes, level.seed))
  const [selected, setSelected] = useState<number[]>([])
  const [anim, setAnim] = useState<{ step: MergeStep | null; used: number }>({ step: null, used: 0 })
  const [log, setLog] = useState<string[]>([])
  const [msg, setMsg] = useState<Message | null>(null)
  const [over, setOver] = useState(false)
  const ticker = useTicker()
  const later = useLater()

  const used = ticker.running ? anim.used : state.comparisons
  const sizeOf = (id: number) => state.runs.find((r) => r.id === id)?.crates.length ?? 0
  const preview = selected.length === 2 ? mergeCost(sizeOf(selected[0]), sizeOf(selected[1])) : null

  const toggle = (id: number) => {
    if (over || ticker.running) return
    play('clack')
    setSelected((sel) => (sel.includes(id) ? sel.filter((x) => x !== id) : sel.length === 2 ? [sel[1], id] : [...sel, id]))
  }

  const finish = (s: PlanState) => {
    const success = s.comparisons <= level.budget
    const opt = level.optimal
    const gears: Gears = !success ? 0 : s.comparisons <= opt ? 3 : s.comparisons <= opt + 2 ? 2 : 1
    const seq = sequentialMergeCost(level.sizes)
    const w = revealWeights(s.runs[0]?.crates ?? [], level.seed)
    onFinish({
      success,
      gears,
      headline: !success ? 'A balança quebrou' : s.comparisons <= opt ? 'Plano ótimo!' : 'Caixas ordenadas',
      stats: [
        { label: 'Suas pesagens', value: String(s.comparisons), tone: s.comparisons <= opt ? 'good' : success ? 'neutral' : 'bad' },
        { label: 'Ótimo', value: String(opt) },
        { label: 'Orçamento', value: String(level.budget) },
        { label: 'Uma pilha só (inserção)', value: String(seq) },
      ],
      debrief: (
        <Debrief
          happened={
            <>
              <p>
                {success
                  ? `Você fundiu todas as pilhas com ${s.comparisons} pesagens.`
                  : `As fusões somaram ${s.comparisons} pesagens, acima do orçamento de ${level.budget}.`}
              </p>
              <MergeTree state={s} />
            </>
          }
          why={<p>{level.explanation}</p>}
          extra={
            success ? (
              <section>
                <h4>Pesos revelados</h4>
                <div className="reveal">
                  {(s.runs[0]?.crates ?? []).map((c) => (
                    <span key={c} className="chip">
                      {crateLabel(c)} · {w[c]} kg
                    </span>
                  ))}
                </div>
              </section>
            ) : undefined
          }
          concept={
            <p>
              Divisão e conquista: divida em partes de tamanho parecido, resolva cada parte, combine (intercale). Merge sort:{' '}
              <span className="math">T(n) = 2T(n/2) + n − 1 ∈ Θ(n log n)</span>. Inserção (uma pilha crescendo): Σ k ={' '}
              <span className="math">n(n−1)/2 ∈ Θ(n²)</span>. Nenhum método por comparações faz menos que ⌈log₂ n!⌉ = Θ(n log n) no pior caso.
            </p>
          }
        />
      ),
    })
  }

  const merge = () => {
    if (selected.length !== 2 || over || ticker.running) return
    const [a, b] = selected
    const sa = sizeOf(a)
    const sb = sizeOf(b)
    const r = planMerge(state, a, b)
    const start = state.comparisons
    setSelected([])
    setMsg({ tone: 'info', text: `Fundindo pilhas de ${sa} e ${sb}: o Duende força ${r.steps.length} pesagens.` })
    const delay = clamp(1800 / Math.max(1, r.steps.length), 90, 320)
    ticker.run(
      r.steps.length,
      delay,
      (k) => {
        setAnim({ step: r.steps[k], used: start + k + 1 })
        play('weigh')
      },
      () => {
        setAnim({ step: null, used: r.state.comparisons })
        setState(r.state)
        setLog((l) => [`${sa} + ${sb} → ${sa + sb}  (${r.steps.length} pesagem${r.steps.length === 1 ? '' : 's'})`, ...l])
        if (r.state.comparisons > level.budget) {
          setOver(true)
          play('bad')
          setMsg({ tone: 'bad', text: `Orçamento estourado: ${r.state.comparisons} pesagens de ${level.budget}.` })
          later(() => finish(r.state), 900)
        } else if (r.state.runs.length === 1) {
          setOver(true)
          play('good')
          setMsg({ tone: 'good', text: `Tudo numa pilha só, com ${r.state.comparisons} pesagens.` })
          later(() => finish(r.state), 900)
        } else setMsg(null)
      },
    )
  }

  const remainingOpt = optimalMergeCost(state.runs.map((r) => r.crates.length))
  const stepTilt: -1 | 0 | 1 = anim.step ? (anim.step.lighter === anim.step.x ? 1 : -1) : 0

  const stage = (
    <>
      <div className="plan-top">
        <Bench label="Prateleiras (cada pilha já está ordenada)" className="plan-shelves">
          <div className="shelves" data-testid="shelves">
            {state.runs.map((r, k) => {
              const on = selected.includes(r.id)
              return (
                <button
                  key={r.id}
                  className={`shelf${on ? ' shelf--on' : ''}`}
                  onClick={() => toggle(r.id)}
                  disabled={over || ticker.running}
                  aria-pressed={on}
                  data-testid={`run-${k}`}
                >
                  <span className="shelf__size">{r.crates.length}</span>
                  <span className="shelf__crates">
                    {r.crates.map((c) => (
                      <span key={c} className={`mini-crate${anim.step && (anim.step.x === c || anim.step.y === c) ? ' mini-crate--hot' : ''}`}>
                        {crateLabel(c)}
                      </span>
                    ))}
                  </span>
                </button>
              )
            })}
          </div>
        </Bench>
        <Bench label="Balança" className="plan-balance">
          <Balance
            tilt={stepTilt}
            left={anim.step ? <SmallCrate label={crateLabel(anim.step.x)} /> : null}
            right={anim.step ? <SmallCrate label={crateLabel(anim.step.y)} /> : null}
            height={210}
          />
        </Bench>
      </div>
      <Bench label="Árvore de fusões (divisão e conquista, de baixo para cima)">
        <MergeTree state={state} />
      </Bench>
    </>
  )

  const side = (
    <>
      <Objective text={level.objective} />
      <div className="panel" style={{ display: 'grid', gap: 10 }}>
        <Gauge label="Pesagens" used={used} budget={level.budget} target={level.optimal} note={`Ótimo possível a partir daqui: +${remainingOpt}`} />
        <p className="plan-preview" data-testid="merge-preview">
          {selected.length === 0 && 'Selecione duas pilhas para fundir.'}
          {selected.length === 1 && `Pilha de ${sizeOf(selected[0])} selecionada. Escolha outra.`}
          {preview !== null && (
            <>
              Fundir {sizeOf(selected[0])} + {sizeOf(selected[1])}: custo <b>{preview}</b> pesage{preview === 1 ? 'm' : 'ns'}.
            </>
          )}
        </p>
        {ticker.running ? (
          <button className="btn btn--block" onClick={ticker.skip}>
            Pular animação
          </button>
        ) : (
          <button className="btn btn--primary btn--block" onClick={merge} disabled={selected.length !== 2 || over} data-testid="merge">
            <Icon name="scale" size={18} /> Fundir
          </button>
        )}
      </div>
      {log.length > 0 && (
        <div className="panel">
          <span className="eyebrow">Registro</span>
          <ul className="log" style={{ marginTop: 6 }}>
            {log.map((l, k) => (
              <li key={log.length - k}>
                <span className="log__n">#{log.length - k}</span>
                {l}
              </li>
            ))}
          </ul>
        </div>
      )}
      <Feedback msg={msg} />
    </>
  )

  return <LevelLayout stage={stage} side={side} />
}
