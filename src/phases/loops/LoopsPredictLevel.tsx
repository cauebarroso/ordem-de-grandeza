import { useState } from 'react'
import { play } from '../../app/sound'
import { useLater, useTicker } from '../../app/useTicker'
import { Bench, Debrief, Feedback, LevelLayout, Objective, type Message } from '../../components/Layout'
import { Icon } from '../../components/Icon'
import type { Gears, LevelProps } from '../../game/types'
import { fmtInt } from '../../lib/format'
import { BLOCKS, countBeats, programLines, traceBeats, type BeatStep } from './blocks'
import { GearMachine } from './GearMachine'
import { runFrames } from './LoopsBuildLevel'
import type { LoopsPredictLevel } from './levels'

interface Result {
  n: number
  predicted: number
  actual: number
}

/** Detalhamento: quantas batidas cada volta externa produziu. */
function breakdown(level: LoopsPredictLevel, n: number): { i: number; beats: number }[] {
  const [outer, inner] = level.program
  return BLOCKS[outer].values(n, 0).map((i) => ({ i, beats: inner ? BLOCKS[inner].values(n, i).length : 1 }))
}

export function LoopsPredictLevelView({ level, onFinish }: LevelProps<LoopsPredictLevel>) {
  const [q, setQ] = useState(0)
  const [input, setInput] = useState('')
  const [results, setResults] = useState<Result[]>([])
  const [running, setRunning] = useState(false)
  const [msg, setMsg] = useState<Message | null>(null)
  const [anim, setAnim] = useState<{ step: BeatStep | null; beats: number; iTurns: number; n: number | null }>({
    step: null,
    beats: 0,
    iTurns: 0,
    n: null,
  })
  const ticker = useTicker()
  const later = useLater()
  const question = level.questions[q]
  const answered = results.length > q
  const done = results.length === level.questions.length
  const nested = level.program.length > 1

  const submit = () => {
    const predicted = Number(input.replace(/\./g, '').trim())
    if (!Number.isInteger(predicted) || predicted < 0 || running || answered) return
    const n = question.n
    const trace = traceBeats(level.program, n, 100_000)
    const { iTurns, stride, frames, delay } = runFrames(trace)
    setRunning(true)
    setMsg({ tone: 'info', text: `Sua previsão: ${fmtInt(predicted)}. Ligando a máquina com n = ${n}…` })
    setAnim({ step: null, beats: 0, iTurns: 0, n })
    ticker.run(
      frames,
      delay,
      (k) => {
        const idx = Math.min(trace.length - 1, (k + 1) * stride - 1)
        setAnim({ step: trace[idx], beats: trace[idx].beat, iTurns: iTurns[idx], n })
        play('tick')
      },
      () => {
        const actual = countBeats(level.program, n)
        setRunning(false)
        setResults((r) => [...r, { n, predicted, actual }])
        if (predicted === actual) {
          play('good')
          setMsg({ tone: 'good', text: <>Previsão certeira! A máquina bateu exatamente {fmtInt(actual)} vezes.</> })
        } else {
          play('bad')
          const known = question.misconceptions.find((m) => m.answer === predicted)
          setMsg({
            tone: 'bad',
            text: (
              <>
                A máquina bateu <b>{fmtInt(actual)}</b> vezes, não {fmtInt(predicted)}. {known ? known.message : 'Confira o detalhamento das voltas abaixo.'}
              </>
            ),
          })
        }
      },
    )
  }

  const nextQuestion = () => {
    setQ((x) => x + 1)
    setInput('')
    setMsg(null)
  }

  const finish = () => {
    const right = results.filter((r) => r.predicted === r.actual).length
    const gears: Gears = right === 2 ? 3 : right === 1 ? 2 : 1
    later(
      () =>
        onFinish({
          success: true,
          gears,
          headline: right === 2 ? 'Previsões certeiras!' : 'A máquina falou mais alto',
          stats: [
            { label: 'Previsões certas', value: `${right} de ${results.length}`, tone: right === 2 ? 'good' : right === 0 ? 'bad' : 'neutral' },
            ...results.map((r) => ({ label: `n = ${fmtInt(r.n)}`, value: fmtInt(r.actual) })),
          ],
          debrief: (
            <Debrief
              happened={
                <ul style={{ margin: 0, paddingLeft: 20 }}>
                  {results.map((r) => (
                    <li key={r.n}>
                      n = {fmtInt(r.n)}: você previu {fmtInt(r.predicted)}, a máquina bateu {fmtInt(r.actual)}{' '}
                      {r.predicted === r.actual ? '✔' : '✘'}
                    </li>
                  ))}
                </ul>
              }
              why={<p>{level.explanation}</p>}
              concept={
                <p>
                  Custo desta máquina: <span className="math">{level.thetaLabel}</span>. Prever, observar e explicar: compare sempre a sua
                  intuição com a contagem real.
                </p>
              }
            />
          ),
        }),
      200,
    )
  }

  const detail = answered ? breakdown(level, question.n) : null

  const resultsTable = (
    <table className="table table--compact">
      <thead>
        <tr>
          <th className="num">n</th>
          <th className="num">Previsão</th>
          <th className="num">Máquina</th>
          <th aria-label="Resultado" />
        </tr>
      </thead>
      <tbody>
        {level.questions.map((qq, k) => {
          const r = results[k]
          return (
            <tr key={qq.n} className={!r ? '' : r.predicted === r.actual ? 'row--ok' : 'row--bad'}>
              <td className="num">{fmtInt(qq.n)}</td>
              <td className="num">{r ? fmtInt(r.predicted) : '—'}</td>
              <td className="num">{r ? fmtInt(r.actual) : '?'}</td>
              <td>{!r ? '' : r.predicted === r.actual ? <Icon name="check" size={16} /> : <Icon name="cross" size={16} />}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )

  const stage = (
    <div className="loops-grid">
      <div className="loops-col">
        <Bench label="Programa misterioso">
          <div className="program" data-testid="program">
            {programLines(level.program).map((l, k) => (
              <div key={k} className="program__line" style={{ paddingLeft: l.indent * 30 }}>
                <span className={l.text.startsWith('bate') ? 'program__body' : 'program__fixed'}>{l.text}</span>
              </div>
            ))}
          </div>
        </Bench>
        <Bench label="Previsões">{resultsTable}</Bench>
      </div>
      <div className="loops-col">
        <Bench label="A máquina">
          <GearMachine program={level.program} step={anim.step} beats={anim.beats} iTurns={anim.iTurns} n={anim.n} />
        </Bench>
      {detail && (
        <Bench label={`Detalhamento para n = ${fmtInt(question.n)}`}>
          <div className="breakdown" data-testid="breakdown">
            {detail.map((d, k) => (
              <span key={k} className="chip chip--info">
                {nested ? (
                  <>
                    i = {fmtInt(d.i)} → {fmtInt(d.beats)} batida{d.beats === 1 ? '' : 's'}
                  </>
                ) : (
                  <>i = {fmtInt(d.i)}</>
                )}
              </span>
            ))}
            <span className="chip chip--brass">
              total: {fmtInt(detail.reduce((a, b) => a + b.beats, 0))} ({detail.length} voltas externas)
            </span>
          </div>
        </Bench>
      )}
      </div>
    </div>
  )

  const side = (
    <>
      <Objective text={level.objective} />
      <div className="panel predict">
        <span className="eyebrow">
          Previsão {Math.min(q + 1, level.questions.length)} de {level.questions.length}
        </span>
        <label className="field" style={{ marginTop: 6 }}>
          <span className="predict__q">
            Quantas batidas para <span className="math">n = {fmtInt(question.n)}</span>?
          </span>
          <input
            className="input"
            inputMode="numeric"
            value={input}
            disabled={answered || running}
            onChange={(e) => setInput(e.target.value.replace(/[^\d.]/g, ''))}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder="sua previsão"
            data-testid="predict-input"
          />
        </label>
        {running ? (
          <button className="btn btn--block" style={{ marginTop: 10 }} onClick={ticker.skip}>
            Pular animação
          </button>
        ) : !answered ? (
          <button className="btn btn--primary btn--block" style={{ marginTop: 10 }} onClick={submit} disabled={input === ''} data-testid="predict-submit">
            <Icon name="play" size={18} /> Ligar e conferir
          </button>
        ) : !done ? (
          <button className="btn btn--primary btn--block" style={{ marginTop: 10 }} onClick={nextQuestion} data-testid="predict-next">
            Próxima previsão <Icon name="next" size={18} />
          </button>
        ) : (
          <button className="btn btn--good btn--block" style={{ marginTop: 10 }} onClick={finish} data-testid="predict-finish">
            <Icon name="check" size={18} /> Concluir encomenda
          </button>
        )}
      </div>
      <Feedback msg={msg} />
    </>
  )

  return <LevelLayout stage={stage} side={side} />
}
