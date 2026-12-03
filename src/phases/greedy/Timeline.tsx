import type { Job } from './scheduling'

export type JobState = 'idle' | 'selected' | 'conflict' | 'taken' | 'discarded' | 'current' | 'optimal'

interface Props {
  jobs: Job[]
  dayStart: number
  dayEnd: number
  states: Record<string, JobState>
  onToggle?: (id: string) => void
  disabled?: boolean
  note?: Record<string, string>
}

/** Linha do tempo (Gantt) dos pedidos. Intervalos semiabertos [início, fim). */
export function Timeline({ jobs, dayStart, dayEnd, states, onToggle, disabled, note }: Props) {
  const span = dayEnd - dayStart
  const pct = (t: number) => ((t - dayStart) / span) * 100
  const hours = Array.from({ length: span + 1 }, (_, k) => dayStart + k)
  return (
    <div className="timeline" data-testid="timeline">
      <div className="timeline__ruler">
        <span className="timeline__label-col" />
        <div className="timeline__track timeline__track--ruler">
          {hours.map((h) => (
            <span key={h} className="timeline__hour" style={{ left: `${pct(h)}%` }}>
              {h}h
            </span>
          ))}
        </div>
      </div>
      {jobs.map((j) => {
        const st = states[j.id] ?? 'idle'
        return (
          <div key={j.id} className={`timeline__row timeline__row--${st}`}>
            <span className="timeline__label-col">
              <b>{j.id}</b> {j.name}
            </span>
            <div className="timeline__track">
              {hours.map((h) => (
                <span key={h} className="timeline__grid" style={{ left: `${pct(h)}%` }} />
              ))}
              <button
                className={`job job--${st}`}
                style={{ left: `${pct(j.start)}%`, width: `${pct(j.end) - pct(j.start)}%` }}
                onClick={() => onToggle?.(j.id)}
                disabled={disabled || !onToggle}
                aria-pressed={st === 'selected' || st === 'conflict'}
                aria-label={`${j.name}, das ${j.start}h às ${j.end}h`}
                data-testid={`job-${j.id}`}
              >
                <span>
                  {j.start}–{j.end}h
                </span>
                {note?.[j.id] && <em>{note[j.id]}</em>}
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
