import type { ReactNode } from 'react'
import type { Stat } from '../game/types'

/** Grade padrão das telas de jogo: palco à esquerda, painel lateral à direita. */
export function LevelLayout({ stage, side }: { stage: ReactNode; side: ReactNode }) {
  return (
    <div className="level">
      <section className="level__stage" aria-label="Área de jogo">
        {stage}
      </section>
      <aside className="level__side" aria-label="Painel da encomenda">
        {side}
      </aside>
    </div>
  )
}

export function Objective({ text, children }: { text: string; children?: ReactNode }) {
  return (
    <div className="panel objective">
      <span className="eyebrow">Objetivo</span>
      <p className="objective__text">{text}</p>
      {children}
    </div>
  )
}

export type Tone = 'good' | 'bad' | 'info' | 'brass'

export interface Message {
  tone: Tone
  text: ReactNode
}

export function Feedback({ msg, testId = 'feedback' }: { msg: Message | null; testId?: string }) {
  if (!msg) return null
  return (
    <div className={`callout callout--${msg.tone}`} role="status" aria-live="polite" data-testid={testId}>
      <div>{msg.text}</div>
    </div>
  )
}

export function Bench({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={`bench ${className}`}>
      <span className="bench__label">{label}</span>
      {children}
    </div>
  )
}

export function Stats({ stats }: { stats: Stat[] }) {
  return (
    <div className="stats">
      {stats.map((s) => (
        <div key={s.label} className={`stat${s.tone && s.tone !== 'neutral' ? ` stat--${s.tone}` : ''}`}>
          <div className="stat__label">{s.label}</div>
          <div className="stat__value">{s.value}</div>
        </div>
      ))}
    </div>
  )
}

/** Bloco padrão do relatório: o que aconteceu, por quê e o conceito formal. */
export function Debrief({ happened, why, concept, extra }: { happened: ReactNode; why?: ReactNode; concept?: ReactNode; extra?: ReactNode }) {
  return (
    <div className="debrief">
      <section>
        <h4>O que aconteceu</h4>
        {happened}
      </section>
      {why && (
        <section>
          <h4>Por quê</h4>
          {why}
        </section>
      )}
      {extra}
      {concept && (
        <section className="concept">
          <h4>Conceito</h4>
          {concept}
        </section>
      )}
    </div>
  )
}
