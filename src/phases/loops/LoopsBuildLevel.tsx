import { useState, type ReactNode } from 'react'
import { play } from '../../app/sound'
import { useLater, useTicker } from '../../app/useTicker'
import { Debrief, Feedback, LevelLayout, Objective, Bench, type Message } from '../../components/Layout'
import { Icon } from '../../components/Icon'
import type { LevelProps, Gears } from '../../game/types'
import { clamp } from '../../lib/math'
import { fmtInt } from '../../lib/format'
import { BLOCKS, countBeats, formulaFor, traceBeats, type BeatStep, type BlockId } from './blocks'
import { GearMachine } from './GearMachine'
import type { LoopsBuildLevel } from './levels'

interface Row {
  n: number
  got: number | null
  want: number
}

export function runFrames(trace: BeatStep[]) {
  const iTurns: number[] = []
  let turns = 0
  trace.forEach((s, k) => {
    if (k > 0 && s.i !== trace[k - 1].i) turns++
    iTurns.push(turns)
  })
  const stride = Math.max(1, Math.ceil(trace.length / 80))
  const frames = Math.ceil(trace.length / stride)
  const delay = clamp(2600 / Math.max(frames, 1), 45, 380)
  return { iTurns, stride, frames, delay }
}

export function LoopsBuildLevelView({ level, onFinish }: LevelProps<LoopsBuildLevel>) {
  const slots = level.palette.length
  const [program, setProgram] = useState<(BlockId | null)[]>(() => Array(slots).fill(null))
  const [attempts, setAttempts] = useState(0)
  const [running, setRunning] = useState(false)
  const [solved, setSolved] = useState(false)
  const [rows, setRows] = useState<Row[]>(() => level.testNs.map((n) => ({ n, got: null, want: level.target.fn(n) })))
  const [msg, setMsg] = useState<Message | null>(null)
  const [anim, setAnim] = useState<{ step: BeatStep | null; beats: number; iTurns: number; n: number | null }>({
    step: null,
    beats: 0,
    iTurns: 0,
    n: null,
  })
  const ticker = useTicker()
  const later = useLater()
  const complete = program.every(Boolean)
  const locked = running || solved

  const place = (id: BlockId) => {
    if (locked) return
    const depth = BLOCKS[id].depth
    setProgram((p) => p.map((x, k) => (k === depth ? id : x)))
    setRows((r) => r.map((x) => ({ ...x, got: null })))
    setMsg(null)
    play('clack')
  }

  const remove = (depth: number) => {
    if (locked) return
    setProgram((p) => p.map((x, k) => (k === depth ? null : x)))
    setRows((r) => r.map((x) => ({ ...x, got: null })))
    setMsg(null)
  }

  const evaluate = (prog: BlockId[]) => {
    const results = level.testNs.map((n) => ({ n, got: countBeats(prog, n), want: level.target.fn(n) }))
    const tries = attempts + 1
    setAttempts(tries)
    setRunning(false)
    setRows(results)
    const ok = results.every((r) => r.got === r.want)
    const mine = formulaFor(prog)
    if (ok) {
      setSolved(true)
      play('good')
      setMsg({ tone: 'good', text: 'A máquina bate exatamente o pedido em todos os testes!' })
      const gears: Gears = tries === 1 ? 3 : tries === 2 ? 2 : 1
      later(
        () =>
          onFinish({
            success: true,
            gears,
            headline: 'Máquina aprovada!',
            stats: [
              { label: 'Ligações', value: String(tries), tone: tries === 1 ? 'good' : 'neutral' },
              { label: 'Contagem', value: level.target.text },
              { label: 'Classe', value: level.target.theta },
            ],
            debrief: (
              <Debrief
                happened={
                  <p>
                    Sua máquina bateu exatamente <span className="math">T(n) = {level.target.text}</span> vezes em todos os testes
                    (n = {level.testNs.join(', ')}).
                  </p>
                }
                why={<p>{level.explanation}</p>}
                concept={
                  <p>
                    <span className="math">T(n) = {level.target.text}</span> ∈ <span className="math">{level.target.theta}</span>. Contar
                    operações é somar, para cada volta do laço externo, quantas voltas o laço interno dá.
                  </p>
                }
              />
            ),
          }),
        1100,
      )
    } else {
      play('bad')
      const bad = results.find((r) => r.got !== r.want)!
      setMsg({
        tone: 'bad',
        text: (
          <>
            Para <b>n = {bad.n}</b>, sua máquina bateu <b>{fmtInt(bad.got)}</b> vezes; a encomenda pede <b>{fmtInt(bad.want)}</b>.
            {mine && (
              <>
                {' '}
                Sua máquina conta <span className="math">{mine.text}</span>; a encomenda pede{' '}
                <span className="math">{level.target.text}</span>.
              </>
            )}
          </>
        ),
      })
    }
  }

  const runMachine = () => {
    if (!complete || locked) return
    const prog = program as BlockId[]
    const trace = traceBeats(prog, level.demoN)
    const { iTurns, stride, frames, delay } = runFrames(trace)
    setRunning(true)
    setMsg({ tone: 'info', text: `Ligando a máquina com n = ${level.demoN}…` })
    setRows((r) => r.map((x) => ({ ...x, got: null })))
    setAnim({ step: null, beats: 0, iTurns: 0, n: level.demoN })
    ticker.run(
      frames,
      delay,
      (k) => {
        const idx = Math.min(trace.length - 1, (k + 1) * stride - 1)
        if (idx < 0) return
        setAnim({ step: trace[idx], beats: trace[idx].beat, iTurns: iTurns[idx], n: level.demoN })
        play('tick')
      },
      () => evaluate(prog),
    )
  }

  const socketLines: { key: string; indent: number; node: ReactNode }[] = program.map((id, depth) => ({
      key: `s${depth}`,
      indent: depth,
      node: id ? (
        <button className="socket socket--filled" onClick={() => remove(depth)} disabled={locked} aria-label={`Remover peça: ${BLOCKS[id].lines.join(' ')}`}>
          <span className="socket__code">
            {BLOCKS[id].lines.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </span>
          {!locked && <Icon name="cross" size={14} />}
        </button>
      ) : (
        <span className="socket" data-testid={`socket-${depth}`}>
          encaixe aqui o laço {depth === 0 ? 'externo (i)' : 'interno (j)'}
        </span>
      ),
    }))
  const footerLines = program
    .map((id, depth) => ({ depth, footer: id ? BLOCKS[id].footer : undefined }))
    .filter((x): x is { depth: number; footer: string } => Boolean(x.footer))
    .reverse()
    .map(({ depth, footer }) => ({ key: `f${depth}`, indent: depth + 1, node: <span className="program__footer">{footer}</span> }))
  const lines = [
    ...socketLines,
    { key: 'body', indent: slots, node: <span className="program__body">bate()&nbsp;&nbsp;<span className="cm">▷ 1 operação</span></span> },
    ...footerLines,
  ]

  const table = (
    <table className="table table--compact" data-testid="test-table">
      <thead>
        <tr>
          <th className="num">n</th>
          <th className="num">Máquina</th>
          <th className="num">Pedido</th>
          <th aria-label="Resultado" />
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.n} className={r.got === null ? '' : r.got === r.want ? 'row--ok' : 'row--bad'}>
            <td className="num">{r.n}</td>
            <td className="num">{r.got === null ? '—' : fmtInt(r.got)}</td>
            <td className="num">{fmtInt(r.want)}</td>
            <td>{r.got === null ? '' : r.got === r.want ? <Icon name="check" size={16} /> : <Icon name="cross" size={16} />}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )

  const stage = (
    <div className="loops-grid">
      <div className="loops-col">
        <Bench label="Programa da máquina">
          <div className="program" data-testid="program">
            {lines.map((l) => (
              <div key={l.key} className="program__line" style={{ paddingLeft: l.indent * 30 }}>
                {l.node}
              </div>
            ))}
          </div>
        </Bench>
      <Bench label="Peças disponíveis">
        <div className="palette">
          {level.palette.map((group, depth) => (
            <div key={depth} className="palette__group">
              <span className="palette__title">{depth === 0 ? 'Laço externo (variável i)' : 'Laço interno (variável j)'}</span>
              <div className="palette__items">
                {group.map((id) => (
                  <button
                    key={id}
                    className={`piece${program[depth] === id ? ' piece--on' : ''}`}
                    onClick={() => place(id)}
                    disabled={locked}
                    data-testid={`piece-${id}`}
                  >
                    {BLOCKS[id].lines.map((l) => (
                      <span key={l}>{l}</span>
                    ))}
                    {BLOCKS[id].footer && <span className="piece__footer">… {BLOCKS[id].footer}</span>}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Bench>
      </div>
      <div className="loops-col">
        <Bench label="A máquina">
          <GearMachine program={program.filter(Boolean) as BlockId[]} step={anim.step} beats={anim.beats} iTurns={anim.iTurns} n={anim.n} />
        </Bench>
        <Bench label="Testes da encomenda">{table}</Bench>
      </div>
    </div>
  )

  const side = (
    <>
      <Objective text={level.objective}>
        <div className="target-formula">
          <span className="math">T(n) = {level.target.text}</span>
        </div>
      </Objective>
      {running ? (
        <button className="btn btn--big btn--block" onClick={ticker.skip}>
          Pular animação
        </button>
      ) : (
        <button className="btn btn--primary btn--big btn--block" onClick={runMachine} disabled={!complete || solved} data-testid="run-machine">
          <Icon name="play" size={18} /> Ligar a máquina
        </button>
      )}
      <p className="muted" style={{ fontSize: 13.5 }}>
        Ligações até agora: <b>{attempts}</b>. {attempts === 0 ? 'Acertar na primeira vale 3 engrenagens.' : ''}
      </p>
      <Feedback msg={msg} />
    </>
  )

  return <LevelLayout stage={stage} side={side} />
}
