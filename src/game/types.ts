import type { ReactNode } from 'react'

export type Gears = 0 | 1 | 2 | 3

/** Campos comuns a toda encomenda (nível). */
export interface LevelBase {
  /** Identificador estável, ex.: "1-3" (oficina 1, encomenda 3). */
  id: string
  title: string
  /** Parágrafo curto da Mestra: contexto + objetivo. */
  brief: string
  /** Objetivo em uma linha (fica visível durante o jogo). */
  objective: string
  /** Regras específicas desta encomenda. */
  rules: string[]
  /** Como as engrenagens são ganhas. */
  gearRule: string
  /** Dicas progressivas da Mestra (usar qualquer uma limita a tentativa a 2 engrenagens). */
  hints: string[]
}

export interface Stat {
  label: string
  value: string
  tone?: 'good' | 'bad' | 'neutral'
}

/** Resultado que um nível entrega à moldura ao terminar. */
export interface LevelOutcome {
  success: boolean
  gears: Gears
  headline: string
  stats: Stat[]
  /** Explicação didática: o que aconteceu, por quê e qual conceito está em jogo. */
  debrief: ReactNode
}

export interface LevelProps<L> {
  level: L
  onFinish: (outcome: LevelOutcome) => void
}

export function clampGears(x: number): Gears {
  if (x >= 3) return 3
  if (x <= 0) return 0
  return Math.round(x) as Gears
}
