import type { ReactNode } from 'react'

interface BalanceProps {
  /** −1: prato esquerdo desce (mais pesado); 1: prato direito desce; 0: equilíbrio. */
  tilt: -1 | 0 | 1
  left?: ReactNode
  right?: ReactNode
  leftLabel?: string
  rightLabel?: string
  caption?: string
  height?: number
}

const ANGLE = 9 // graus
const ARM = 136
const EASE = 'transform 520ms cubic-bezier(.3,1.4,.5,1)'

function Pan({ x, dy, content, label }: { x: number; dy: number; content: ReactNode; label?: string }) {
  return (
    <g style={{ transform: `translate(${x}px, ${dy}px)`, transition: EASE }}>
      <path d="M 0 62 L -42 132 M 0 62 L 42 132" stroke="#1f2430" strokeWidth="1.6" />
      <circle cx="0" cy="62" r="4" fill="#1f2430" />
      <path d="M -56 132 Q 0 160 56 132 Z" fill="#e3bd66" stroke="#1f2430" strokeWidth="2" />
      <g transform="translate(0 130)">{content}</g>
      {label && (
        <text x="0" y="176" textAnchor="middle" className="balance__label">
          {label}
        </text>
      )}
    </g>
  )
}

/** Balança de dois pratos em SVG. O conteúdo de cada prato é desenhado em coordenadas locais (0,0 = centro do prato). */
export function Balance({ tilt, left, right, leftLabel, rightLabel, caption, height = 220 }: BalanceProps) {
  const rad = (tilt * ANGLE * Math.PI) / 180
  const dy = ARM * Math.sin(rad)
  return (
    <svg viewBox={`0 0 400 ${height}`} className="balance" role="img" aria-label={caption ?? 'Balança de dois pratos'}>
      <rect x="150" y={height - 16} width="100" height="12" rx="3" fill="#cdbfa6" stroke="#1f2430" strokeWidth="1.5" />
      <path d={`M200 ${height - 16} V 58`} stroke="#1f2430" strokeWidth="7" />
      <g style={{ transform: `rotate(${tilt * ANGLE}deg)`, transformOrigin: '200px 58px', transition: EASE }}>
        <rect x={200 - ARM - 6} y="54" width={2 * ARM + 12} height="9" rx="4" fill="#a8761f" stroke="#1f2430" strokeWidth="2" />
      </g>
      <path d="M200 38 l -9 18 h 18 z" fill="#1f2430" />
      <circle cx="200" cy="58" r="7" fill="#fbf8f2" stroke="#1f2430" strokeWidth="2" />
      <Pan x={200 - ARM} dy={-dy} content={left} label={leftLabel} />
      <Pan x={200 + ARM} dy={dy} content={right} label={rightLabel} />
    </svg>
  )
}
