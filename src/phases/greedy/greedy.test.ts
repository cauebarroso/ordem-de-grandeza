import { describe, expect, it } from 'vitest'
import { mulberry32, randInt } from '../../lib/rng'
import { changeTable, greedyChange, optimalChange, sumOf } from './coins'
import { GREEDY_LEVELS, type CoinChangeLevel, type RuleLevel, type ScheduleLevel } from './levels'
import { bruteForceOptimum, isValidSchedule, optimumSchedule, runRule, type Job, type RuleId } from './scheduling'

/** Mínimo de moedas por força bruta (busca em largura), para conferir a PD. */
function bfsMin(coins: number[], v: number): number {
  const dist = new Map<number, number>([[0, 0]])
  const queue = [0]
  while (queue.length) {
    const x = queue.shift()!
    if (x === v) return dist.get(x)!
    for (const c of coins) {
      const y = x + c
      if (y <= v && !dist.has(y)) {
        dist.set(y, dist.get(x)! + 1)
        queue.push(y)
      }
    }
  }
  return Infinity
}

describe('Oficina 5 — troco', () => {
  it('a PD coincide com a força bruta', () => {
    for (const coins of [[1, 5, 10, 25, 50, 100], [1, 7, 10], [1, 3, 4]]) {
      const t = changeTable(coins, 150)
      for (let v = 0; v <= 150; v++) {
        expect(t.min[v], `${coins} v=${v}`).toBe(bfsMin(coins, v))
        expect(sumOf(optimalChange(coins, v))).toBe(v)
      }
    }
  })
  it('sistema 1,5,10,25,50,100 é canônico (guloso ótimo até 500)', () => {
    const coins = [1, 5, 10, 25, 50, 100]
    const t = changeTable(coins, 500)
    for (let v = 1; v <= 500; v++) expect(greedyChange(coins, v).length).toBe(t.min[v])
  })
  it('valores documentados', () => {
    const g = (c: number[], v: number) => greedyChange(c, v).length
    const o = (c: number[], v: number) => optimalChange(c, v).length
    const real = [1, 5, 10, 25, 50, 100]
    expect([68, 143, 91].map((v) => [g(real, v), o(real, v)])).toEqual([[6, 6], [7, 7], [5, 5]])
    const sea = [1, 7, 10]
    expect([14, 21, 24].map((v) => [g(sea, v), o(sea, v)])).toEqual([[5, 2], [3, 3], [6, 3]])
  })
  it('níveis usam os valores documentados', () => {
    const lv = GREEDY_LEVELS.filter((l): l is CoinChangeLevel => l.kind === 'coin-change')
    expect(lv.map((l) => l.amounts)).toEqual([[68, 143, 91], [14, 21, 24]])
  })
})

function randomJobs(rng: () => number, n: number): Job[] {
  return Array.from({ length: n }, (_, i) => {
    const s = randInt(rng, 0, 20)
    return { id: `t${i}`, name: `t${i}`, start: s, end: s + randInt(rng, 1, 8) }
  })
}

describe('Oficina 5 — seleção de intervalos', () => {
  it('"termina mais cedo" é ótimo em 500 instâncias aleatórias', () => {
    const rng = mulberry32(11)
    for (let t = 0; t < 500; t++) {
      const jobs = randomJobs(rng, randInt(rng, 1, 11))
      const g = runRule('earliest-finish', jobs).chosen
      expect(isValidSchedule(g)).toBe(true)
      expect(g.length).toBe(bruteForceOptimum(jobs))
    }
  })
  it('todas as regras produzem agendas válidas', () => {
    const rng = mulberry32(12)
    for (let t = 0; t < 200; t++) {
      const jobs = randomJobs(rng, 9)
      for (const r of ['earliest-start', 'shortest', 'fewest-conflicts', 'earliest-finish'] as RuleId[]) {
        expect(isValidSchedule(runRule(r, jobs).chosen)).toBe(true)
      }
    }
  })
  it('agenda manual (5.3): ótimo = 4', () => {
    const l = GREEDY_LEVELS.find((x): x is ScheduleLevel => x.kind === 'schedule')!
    expect(bruteForceOptimum(l.jobs)).toBe(4)
    expect(optimumSchedule(l.jobs).map((x) => x.id)).toEqual(['B', 'D', 'F', 'I'])
    expect(runRule('earliest-start', l.jobs).chosen.length).toBe(3)
  })
  it('dias do Duende (5.4): cada regra errada falha no dia previsto; a certa resiste', () => {
    const l = GREEDY_LEVELS.find((x): x is RuleLevel => x.kind === 'greedy-rule')!
    const res = (r: RuleId) => l.days.map((d) => runRule(r, d.jobs).chosen.length)
    const opt = l.days.map((d) => bruteForceOptimum(d.jobs))
    expect(opt).toEqual([3, 2, 4])
    expect(res('earliest-start')).toEqual([1, 2, 4])
    expect(res('shortest')).toEqual([3, 1, 4])
    expect(res('fewest-conflicts')).toEqual([3, 2, 3])
    expect(res('earliest-finish')).toEqual(opt)
  })
})
