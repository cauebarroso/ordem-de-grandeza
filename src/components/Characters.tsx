import type { ReactNode } from 'react'
import { gearPath } from '../lib/gear'

/** Mestra Teodora: medalhão estilo gravura, com óculos de oficina na testa. */
export function TeodoraAvatar({ size = 52 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <circle cx="32" cy="32" r="31" fill="#f3e2b8" stroke="#1f2430" strokeWidth="2" />
      <circle cx="32" cy="32" r="27" fill="none" stroke="#a8761f" strokeWidth="1.2" strokeDasharray="2 2.6" />
      {/* coque */}
      <circle cx="32" cy="13" r="6.5" fill="#1f2430" />
      {/* rosto */}
      <path d="M19 33c0-9 5.8-15 13-15s13 6 13 15-5.8 15-13 15-13-6-13-15z" fill="#fbf8f2" stroke="#1f2430" strokeWidth="2" />
      {/* cabelo */}
      <path d="M19.5 31c1-8 6-12.8 12.5-12.8S43.5 23 44.5 31c-3.5-4.3-8-6.3-12.5-6.3S23 26.7 19.5 31z" fill="#1f2430" />
      {/* óculos na testa */}
      <circle cx="26.5" cy="25.5" r="3.6" fill="#e3bd66" stroke="#1f2430" strokeWidth="1.6" />
      <circle cx="37.5" cy="25.5" r="3.6" fill="#e3bd66" stroke="#1f2430" strokeWidth="1.6" />
      <path d="M30.1 25.5h3.8" stroke="#1f2430" strokeWidth="1.6" />
      {/* olhos e sorriso */}
      <circle cx="27" cy="34" r="1.5" fill="#1f2430" />
      <circle cx="37" cy="34" r="1.5" fill="#1f2430" />
      <path d="M28 40.5c2.5 2 5.5 2 8 0" fill="none" stroke="#1f2430" strokeWidth="1.8" strokeLinecap="round" />
      {/* gola */}
      <path d="M20 56c3-5 7-7.5 12-7.5S41 51 44 56" fill="#2f4f7f" stroke="#1f2430" strokeWidth="2" />
    </svg>
  )
}

const DUENDE_BODY = gearPath(32, 34, 24, 19, 10, 0)

/** Duende do Pior Caso: uma engrenagem enferrujada com olhos e chifres. */
export function DuendeAvatar({ size = 52 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <path d="M17 17l-4-11 11 6zM47 17l4-11-11 6z" fill="#7d2a1f" stroke="#1f2430" strokeWidth="1.8" strokeLinejoin="round" />
      <path d={DUENDE_BODY} fill="#a63a2b" stroke="#1f2430" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="32" cy="34" r="15" fill="#c4553f" />
      <ellipse cx="25" cy="31" rx="4.2" ry="5" fill="#fbf8f2" stroke="#1f2430" strokeWidth="1.6" />
      <ellipse cx="39" cy="31" rx="4.2" ry="5" fill="#fbf8f2" stroke="#1f2430" strokeWidth="1.6" />
      <circle cx="26.2" cy="32.2" r="2" fill="#1f2430" />
      <circle cx="37.8" cy="32.2" r="2" fill="#1f2430" />
      <path d="M21 25.5l7 2.5M43 25.5l-7 2.5" stroke="#1f2430" strokeWidth="2" strokeLinecap="round" />
      <path d="M24 40c4 4.5 12 4.5 16 0" fill="#fbf8f2" stroke="#1f2430" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M28.5 41.6v2M32 42.4v2M35.5 41.6v2" stroke="#1f2430" strokeWidth="1.2" />
    </svg>
  )
}

export function Speech({ who, children, compact }: { who: 'mestra' | 'duende'; children: ReactNode; compact?: boolean }) {
  const isD = who === 'duende'
  return (
    <div className={`speech${isD ? ' speech--duende' : ''}`} data-testid={`speech-${who}`}>
      <div className="speech__avatar" style={compact ? { width: 40, height: 40 } : undefined}>
        {isD ? <DuendeAvatar size={compact ? 40 : 52} /> : <TeodoraAvatar size={compact ? 40 : 52} />}
      </div>
      <div className="speech__bubble" role={isD ? 'status' : undefined}>
        <span className="speech__name">{isD ? 'Duende do Pior Caso' : 'Mestra Teodora'}</span>
        {children}
      </div>
    </div>
  )
}
