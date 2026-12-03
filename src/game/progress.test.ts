import { describe, expect, it } from 'vitest'
import { ALL_LEVELS, MAX_GEARS, PHASES, findLevel, nextLevelId } from './campaign'
import {
  campaignCompleted,
  emptySave,
  isLevelUnlocked,
  isPhaseUnlocked,
  nextPendingLevel,
  recordOutcome,
  sanitizeSave,
  sealFor,
  totalGears,
} from './progressLogic'

describe('campanha', () => {
  it('26 encomendas com ids únicos e ordenados', () => {
    expect(ALL_LEVELS).toHaveLength(26)
    expect(MAX_GEARS).toBe(78)
    expect(new Set(ALL_LEVELS.map((l) => l.id)).size).toBe(26)
    PHASES.forEach((p, k) => p.levels.forEach((l, i) => expect(l.id).toBe(`${k + 1}-${i + 1}`)))
    expect(findLevel('3-2')?.phase.id).toBe('arquivo')
    expect(nextLevelId('1-6')).toBe('2-1')
    expect(nextLevelId('6-3')).toBeUndefined()
  })
  it('toda encomenda tem textos e pelo menos duas dicas', () => {
    for (const l of ALL_LEVELS) {
      expect(l.title.length).toBeGreaterThan(3)
      expect(l.brief.length).toBeGreaterThan(40)
      expect(l.objective.length).toBeGreaterThan(10)
      expect(l.rules.length).toBeGreaterThan(0)
      expect(l.hints.length).toBeGreaterThanOrEqual(2)
    }
  })
})

describe('progresso', () => {
  it('desbloqueio sequencial', () => {
    let s = emptySave()
    expect(isLevelUnlocked(s, '1-1')).toBe(true)
    expect(isLevelUnlocked(s, '1-2')).toBe(false)
    expect(isPhaseUnlocked(s, PHASES[1])).toBe(false)
    s = recordOutcome(s, '1-1', true, 2)
    expect(isLevelUnlocked(s, '1-2')).toBe(true)
    for (const l of PHASES[0].levels) s = recordOutcome(s, l.id, true, 1)
    expect(isPhaseUnlocked(s, PHASES[1])).toBe(true)
    expect(isPhaseUnlocked(s, PHASES[2])).toBe(false)
  })
  it('falha não desbloqueia e o melhor resultado é mantido', () => {
    let s = emptySave()
    s = recordOutcome(s, '1-1', false, 0)
    expect(isLevelUnlocked(s, '1-2')).toBe(false)
    s = recordOutcome(s, '1-1', true, 3)
    s = recordOutcome(s, '1-1', true, 1)
    expect(s.levels['1-1']).toEqual({ gears: 3, completed: true, attempts: 3 })
  })
  it('modo apresentação desbloqueia tudo', () => {
    const s = { ...emptySave(), settings: { sound: false, reducedMotion: false, demoMode: true } }
    expect(ALL_LEVELS.every((l) => isLevelUnlocked(s, l.id))).toBe(true)
  })
  it('save corrompido vira save vazio; campos estranhos são saneados', () => {
    expect(sanitizeSave(null)).toEqual(emptySave())
    expect(sanitizeSave({ version: 9 })).toEqual(emptySave())
    const s = sanitizeSave({ version: 1, levels: { '1-1': { gears: 7, completed: 1, attempts: -3 }, xyz: {} }, settings: { sound: 'sim' } })
    expect(s.levels).toEqual({ '1-1': { gears: 0, completed: true, attempts: 0 } })
    expect(s.settings.sound).toBe(true)
  })
  it('selos e conclusão', () => {
    let s = emptySave()
    for (const l of ALL_LEVELS) s = recordOutcome(s, l.id, true, 3)
    expect(campaignCompleted(s)).toBe(true)
    expect(totalGears(s)).toBe(78)
    expect(sealFor(78)).toBe('ouro')
    expect(sealFor(50)).toBe('prata')
    expect(sealFor(26)).toBe('latao')
    expect(nextPendingLevel(s)).toBeUndefined()
    expect(nextPendingLevel(emptySave())).toBe('1-1')
  })
})
