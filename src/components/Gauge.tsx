import { fmtInt } from '../lib/format'

interface GaugeProps {
  label: string
  used: number
  budget: number
  /** Valor ótimo (marcado em verde na trilha). */
  target?: number
  unit?: string
  note?: string
}

/** Medidor de vapor: cada segmento é uma operação do orçamento. */
export function Gauge({ label, used, budget, target, unit = '', note }: GaugeProps) {
  const segs = Math.min(budget, 60)
  const perSeg = budget / segs
  const danger = used >= budget - Math.max(1, Math.round(budget * 0.15)) && used > 0
  return (
    <div className={`gauge${danger ? ' gauge--danger' : ''}`} data-testid="gauge">
      <div className="gauge__head">
        <span className="gauge__label">{label}</span>
        <span className="gauge__value" aria-live="polite">
          {fmtInt(used)}
          <small>
            {' '}
            / {fmtInt(budget)}
            {unit ? ` ${unit}` : ''}
          </small>
        </span>
      </div>
      <div className="gauge__track" aria-hidden>
        {Array.from({ length: segs }, (_, k) => {
          const upTo = (k + 1) * perSeg
          const cls = [
            'gauge__seg',
            upTo <= used ? 'gauge__seg--used' : '',
            target !== undefined && Math.ceil(target / perSeg) === k + 1 ? 'gauge__seg--target' : '',
          ]
          return <span key={k} className={cls.join(' ')} />
        })}
      </div>
      {note && <span className="gauge__note">{note}</span>}
    </div>
  )
}
