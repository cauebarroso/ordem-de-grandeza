import { gearPath } from '../../lib/gear'
import type { BeatStep, BlockId } from './blocks'

interface Props {
  program: readonly BlockId[]
  /** Passo atual da execução (null = parada). */
  step: BeatStep | null
  /** Quantas vezes i mudou até agora (gira a engrenagem externa). */
  iTurns: number
  beats: number
  n: number | null
}

const G_OUTER = gearPath(0, 0, 62, 52, 14, 14)
const G_INNER = gearPath(0, 0, 42, 33, 10, 10)

/** A máquina: engrenagem de i, engrenagem de j, martelo que bate no sino e contador de batidas. */
export function GearMachine({ program, step, iTurns, beats, n }: Props) {
  const nested = program.length > 1
  const outerAngle = (nested ? iTurns : beats) * (360 / 14)
  const innerAngle = -beats * (360 / 10)
  const digits = String(Math.min(beats, 999_999)).padStart(6, '0').split('')

  return (
    <div className="machine" data-testid="machine">
      <svg viewBox="0 0 460 196" className="machine__svg" role="img" aria-label={`Máquina: ${beats} batidas`}>
        <rect x="8" y="176" width="444" height="12" rx="3" fill="#cdbfa6" stroke="#1f2430" strokeWidth="1.5" />
        {/* engrenagem externa (i) */}
        <g transform="translate(92 98)">
          <g style={{ transform: `rotate(${outerAngle}deg)`, transition: 'transform 160ms ease-out' }}>
            <path d={G_OUTER} fill="#e3bd66" stroke="#1f2430" strokeWidth="2" fillRule="evenodd" />
            <path d="M0 -50 V -20 M0 20 V 50 M-50 0 H -20 M20 0 H 50" stroke="#a8761f" strokeWidth="5" strokeLinecap="round" />
          </g>
          <circle r="23" fill="#fbf8f2" stroke="#1f2430" strokeWidth="2" />
          <text y="-5" textAnchor="middle" className="machine__var">
            i
          </text>
          <text y="13" textAnchor="middle" className="machine__val">
            {step ? step.i : '–'}
          </text>
        </g>
        {/* engrenagem interna (j) */}
        {nested && (
          <g transform="translate(182 126)">
            <g style={{ transform: `rotate(${innerAngle}deg)`, transition: 'transform 160ms ease-out' }}>
              <path d={G_INNER} fill="#c9a24c" stroke="#1f2430" strokeWidth="2" fillRule="evenodd" />
              <path d="M0 -32 V -16 M0 16 V 32 M-32 0 H -16 M16 0 H 32" stroke="#82590f" strokeWidth="4" strokeLinecap="round" />
            </g>
            <circle r="19" fill="#fbf8f2" stroke="#1f2430" strokeWidth="2" />
            <text y="-4" textAnchor="middle" className="machine__var">
              j
            </text>
            <text y="12" textAnchor="middle" className="machine__val machine__val--small">
              {step?.j ?? '–'}
            </text>
          </g>
        )}
        {/* correia até o martelo */}
        <path d={nested ? 'M182 126 L 330 150' : 'M92 98 L 330 150'} stroke="#1f2430" strokeWidth="2" strokeDasharray="5 4" opacity="0.5" />
        {/* sino */}
        <g transform="translate(372 0)">
          <path d="M0 176 V 92" stroke="#1f2430" strokeWidth="6" />
          <path d="M-34 70 a34 30 0 0 1 68 0 v14 h-68z" fill="#a8761f" stroke="#1f2430" strokeWidth="2" />
          <rect x="-40" y="84" width="80" height="8" rx="2" fill="#82590f" stroke="#1f2430" strokeWidth="1.5" />
        </g>
        {/* martelo */}
        <g transform="translate(330 150)">
          <g key={beats} className={beats > 0 ? 'machine__hammer machine__hammer--strike' : 'machine__hammer'}>
            <path d="M0 0 L 22 -64" stroke="#1f2430" strokeWidth="5" strokeLinecap="round" />
            <rect x="10" y="-82" width="28" height="18" rx="3" fill="#474c58" stroke="#1f2430" strokeWidth="2" transform="rotate(20 24 -73)" />
          </g>
          <circle r="7" fill="#1f2430" />
        </g>
        {n !== null && (
          <text x="14" y="24" className="machine__n">
            n = {n}
          </text>
        )}
      </svg>
      <div className="odometer" aria-hidden>
        <span className="odometer__label">batidas</span>
        <span className="odometer__digits">
          {digits.map((d, k) => (
            <span key={k}>{d}</span>
          ))}
        </span>
      </div>
    </div>
  )
}
