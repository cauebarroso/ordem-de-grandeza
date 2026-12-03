import { useMemo, useState } from 'react'
import { play } from '../../app/sound'
import { useLater } from '../../app/useTicker'
import { Icon } from '../../components/Icon'
import { Bench, Debrief, Feedback, LevelLayout, Objective, type Message } from '../../components/Layout'
import type { Gears, LevelProps } from '../../game/types'
import type { ScheduleLevel } from './levels'
import { compatible, optimumSchedule } from './scheduling'
import { Timeline, type JobState } from './Timeline'

export function ScheduleLevelView({ level, onFinish }: LevelProps<ScheduleLevel>) {
  const [chosen, setChosen] = useState<string[]>([])
  const [msg, setMsg] = useState<Message | null>(null)
  const [done, setDone] = useState(false)
  const later = useLater()
  const byId = useMemo(() => Object.fromEntries(level.jobs.map((j) => [j.id, j])), [level.jobs])

  const conflicted = new Set<string>()
  for (const a of chosen)
    for (const b of chosen) if (a !== b && !compatible(byId[a], byId[b])) conflicted.add(a)

  const states: Record<string, JobState> = {}
  for (const id of chosen) states[id] = conflicted.has(id) ? 'conflict' : 'selected'

  const toggle = (id: string) => {
    if (done) return
    play('clack')
    setMsg(null)
    setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]))
  }

  const submit = () => {
    if (done || chosen.length === 0 || conflicted.size > 0) return
    setDone(true)
    const opt = optimumSchedule(level.jobs)
    const k = chosen.length
    const best = opt.length
    const gears: Gears = k >= best ? 3 : k === best - 1 ? 2 : 1
    const mine = [...chosen].sort((a, b) => byId[a].start - byId[b].start)
    play(k >= best ? 'good' : 'bad')
    setMsg(
      k >= best
        ? { tone: 'good', text: `Agenda ótima: ${k} pedidos!` }
        : { tone: 'bad', text: `Agenda válida com ${k} pedidos, mas cabiam ${best}.` },
    )
    later(
      () =>
        onFinish({
          success: true,
          gears,
          headline: k >= best ? 'Agenda ótima!' : 'Agenda enviada',
          stats: [
            { label: 'Seus pedidos', value: String(k), tone: k >= best ? 'good' : 'neutral' },
            { label: 'Máximo possível', value: String(best) },
          ],
          debrief: (
            <Debrief
              happened={
                <>
                  <p>Sua agenda: {mine.map((id) => `${byId[id].name} (${byId[id].start}–${byId[id].end}h)`).join(' · ')}.</p>
                  <p>
                    Uma agenda ótima: {opt.map((j) => `${j.name} (${j.start}–${j.end}h)`).join(' · ')}.
                  </p>
                </>
              }
              why={
                <p>
                  Toda agenda sem sobreposição é <b>válida</b>; a <b>ótima</b> atende o máximo de pedidos. Pedidos longos que começam cedo — como o
                  Censo da cidade, das 8h às 14h — parecem importantes, mas bloqueiam a máquina por muito tempo. Existe uma regra gulosa simples que
                  sempre encontra uma agenda ótima. Descubra qual na próxima encomenda.
                </p>
              }
              concept={
                <p>
                  Seleção de intervalos: escolher o maior subconjunto de intervalos [início, fim) sem sobreposição. É um problema de otimização com
                  restrições: primeiro garanta a validade, depois a otimalidade.
                </p>
              }
            />
          ),
        }),
      900,
    )
  }

  const stage = (
    <Bench label={`Pedidos para amanhã (${level.dayStart}h–${level.dayEnd}h)`}>
      <Timeline jobs={level.jobs} dayStart={level.dayStart} dayEnd={level.dayEnd} states={states} onToggle={toggle} disabled={done} />
      <p className="muted" style={{ fontSize: 13.5, marginTop: 8 }}>
        Clique nos pedidos para colocá-los na agenda. A máquina executa um pedido por vez.
      </p>
    </Bench>
  )

  const side = (
    <>
      <Objective text={level.objective} />
      <div className="panel" style={{ display: 'grid', gap: 10 }}>
        <div className="btn-row">
          <span className="chip chip--brass" data-testid="chosen-count">
            Na agenda: {chosen.length}
          </span>
          <span className={`chip ${conflicted.size ? 'chip--bad' : 'chip--good'}`}>Conflitos: {conflicted.size}</span>
        </div>
        <button className="btn btn--primary btn--block" onClick={submit} disabled={done || chosen.length === 0 || conflicted.size > 0} data-testid="submit-schedule">
          <Icon name="check" size={18} /> Enviar agenda
        </button>
        {conflicted.size > 0 && <p className="muted" style={{ fontSize: 13.5 }}>Pedidos em vermelho se sobrepõem. Retire algum para enviar.</p>}
      </div>
      <Feedback msg={msg} />
    </>
  )

  return <LevelLayout stage={stage} side={side} />
}
