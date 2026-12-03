/** Regras puras de progresso, desbloqueio e salvamento (testáveis sem React). */
import type { Gears } from './types'
import { ALL_LEVELS, MAX_GEARS, PHASES, type PhaseDef } from './campaign'

export interface Settings {
  sound: boolean
  reducedMotion: boolean
  /** Modo apresentação: desbloqueia todas as encomendas. */
  demoMode: boolean
}

export interface LevelRecord {
  gears: Gears
  completed: boolean
  attempts: number
}

export interface SaveData {
  version: 1
  levels: Record<string, LevelRecord>
  settings: Settings
  seenIntro: boolean
}

export const DEFAULT_SETTINGS: Settings = { sound: true, reducedMotion: false, demoMode: false }

export function emptySave(): SaveData {
  return { version: 1, levels: {}, settings: { ...DEFAULT_SETTINGS }, seenIntro: false }
}

/** Valida dados lidos do armazenamento; qualquer coisa estranha vira um save vazio. */
export function sanitizeSave(raw: unknown): SaveData {
  const base = emptySave()
  if (!raw || typeof raw !== 'object') return base
  const r = raw as Partial<SaveData>
  if (r.version !== 1) return base
  const levels: Record<string, LevelRecord> = {}
  const validIds = new Set(ALL_LEVELS.map((l) => l.id))
  if (r.levels && typeof r.levels === 'object') {
    for (const [id, rec] of Object.entries(r.levels)) {
      if (!validIds.has(id) || !rec || typeof rec !== 'object') continue
      const g = Number((rec as LevelRecord).gears)
      levels[id] = {
        gears: (g >= 0 && g <= 3 ? Math.floor(g) : 0) as Gears,
        completed: Boolean((rec as LevelRecord).completed),
        attempts: Math.max(0, Math.floor(Number((rec as LevelRecord).attempts) || 0)),
      }
    }
  }
  const s = (r.settings ?? {}) as Partial<Settings>
  return {
    version: 1,
    levels,
    settings: {
      sound: typeof s.sound === 'boolean' ? s.sound : DEFAULT_SETTINGS.sound,
      reducedMotion: typeof s.reducedMotion === 'boolean' ? s.reducedMotion : DEFAULT_SETTINGS.reducedMotion,
      demoMode: typeof s.demoMode === 'boolean' ? s.demoMode : DEFAULT_SETTINGS.demoMode,
    },
    seenIntro: Boolean(r.seenIntro),
  }
}

export function isCompleted(save: SaveData, levelId: string): boolean {
  return Boolean(save.levels[levelId]?.completed)
}

export function isPhaseCompleted(save: SaveData, phase: PhaseDef): boolean {
  return phase.levels.every((l) => isCompleted(save, l.id))
}

export function isLevelUnlocked(save: SaveData, levelId: string): boolean {
  if (save.settings.demoMode) return true
  for (let p = 0; p < PHASES.length; p++) {
    const phase = PHASES[p]
    const k = phase.levels.findIndex((l) => l.id === levelId)
    if (k < 0) continue
    if (k > 0) return isCompleted(save, phase.levels[k - 1].id)
    return p === 0 || isPhaseCompleted(save, PHASES[p - 1])
  }
  return false
}

export function isPhaseUnlocked(save: SaveData, phase: PhaseDef): boolean {
  return isLevelUnlocked(save, phase.levels[0].id)
}

/** Registra uma tentativa; guarda sempre o melhor resultado. */
export function recordOutcome(save: SaveData, levelId: string, success: boolean, gears: Gears): SaveData {
  const prev = save.levels[levelId] ?? { gears: 0 as Gears, completed: false, attempts: 0 }
  const next: LevelRecord = {
    attempts: prev.attempts + 1,
    completed: prev.completed || success,
    gears: success ? (Math.max(prev.gears, gears) as Gears) : prev.gears,
  }
  return { ...save, levels: { ...save.levels, [levelId]: next } }
}

export function phaseGears(save: SaveData, phase: PhaseDef): { got: number; max: number } {
  return {
    got: phase.levels.reduce((acc, l) => acc + (save.levels[l.id]?.gears ?? 0), 0),
    max: phase.levels.length * 3,
  }
}

export function totalGears(save: SaveData): number {
  return ALL_LEVELS.reduce((acc, l) => acc + (save.levels[l.id]?.gears ?? 0), 0)
}

export function campaignCompleted(save: SaveData): boolean {
  return PHASES.every((p) => isPhaseCompleted(save, p))
}

export type Seal = 'ouro' | 'prata' | 'latao'

export function sealFor(gears: number): Seal {
  const ratio = gears / MAX_GEARS
  if (ratio >= 0.85) return 'ouro'
  if (ratio >= 0.6) return 'prata'
  return 'latao'
}

/** Primeira encomenda ainda não concluída (para o botão "Continuar"). */
export function nextPendingLevel(save: SaveData): string | undefined {
  return ALL_LEVELS.find((l) => !isCompleted(save, l.id) && isLevelUnlocked(save, l.id))?.id
}
