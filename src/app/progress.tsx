import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Gears } from '../game/types'
import {
  emptySave,
  isLevelUnlocked,
  recordOutcome,
  sanitizeSave,
  type SaveData,
  type Settings,
} from '../game/progressLogic'
import { setSoundEnabled } from './sound'
import { loadRaw, saveRaw, storageAvailable } from './storage'

interface ProgressApi {
  save: SaveData
  record: (levelId: string, success: boolean, gears: Gears) => void
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void
  markIntroSeen: () => void
  reset: () => void
  unlocked: (levelId: string) => boolean
  /** false quando o navegador não permite salvar (o jogo continua funcionando). */
  persistent: boolean
}

const ProgressContext = createContext<ProgressApi | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [save, setSave] = useState<SaveData>(() => sanitizeSave(loadRaw()))
  const [persistent] = useState(storageAvailable)

  useEffect(() => {
    saveRaw(save)
    setSoundEnabled(save.settings.sound)
    const reduce = save.settings.reducedMotion
    document.documentElement.dataset.motion = reduce ? 'reduced' : 'full'
  }, [save])

  const record = useCallback((levelId: string, success: boolean, gears: Gears) => {
    setSave((s) => recordOutcome(s, levelId, success, gears))
  }, [])

  const setSetting = useCallback(<K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSave((s) => ({ ...s, settings: { ...s.settings, [key]: value } }))
  }, [])

  const markIntroSeen = useCallback(() => setSave((s) => (s.seenIntro ? s : { ...s, seenIntro: true })), [])

  const reset = useCallback(() => setSave((s) => ({ ...emptySave(), settings: s.settings })), [])

  const api = useMemo<ProgressApi>(
    () => ({ save, record, setSetting, markIntroSeen, reset, unlocked: (id) => isLevelUnlocked(save, id), persistent }),
    [save, record, setSetting, markIntroSeen, reset, persistent],
  )

  return <ProgressContext.Provider value={api}>{children}</ProgressContext.Provider>
}

export function useProgress(): ProgressApi {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress fora do ProgressProvider')
  return ctx
}
