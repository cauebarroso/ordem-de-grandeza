import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/rng'
import {
  adversarialMerge,
  manualDone,
  manualInit,
  manualMove,
  manualWeigh,
  optimalMergeCost,
  planInit,
  planMerge,
  revealWeights,
  sequentialMergeCost,
  type PlanState,
} from './merge'
import { SORTING_LEVELS } from './levels'

describe('Oficina 4 — intercalação contra o Duende', () => {
  it('fundir a com b custa exatamente a + b − 1', () => {
    for (let a = 1; a <= 9; a++)
      for (let b = 1; b <= 9; b++) {
        const A = Array.from({ length: a }, (_, i) => i)
        const B = Array.from({ length: b }, (_, i) => 100 + i)
        const { result, steps } = adversarialMerge(A, B, a * 31 + b)
        expect(steps).toHaveLength(a + b - 1)
        expect(result).toHaveLength(a + b)
        // preserva a ordem interna de cada pilha
        expect(result.filter((x) => x < 100)).toEqual(A)
        expect(result.filter((x) => x >= 100)).toEqual(B)
      }
  })
})

describe('Oficina 4 — plano de fusões', () => {
  it('ótimos documentados', () => {
    expect(optimalMergeCost([1, 1, 1, 1, 1, 1, 1, 1])).toBe(17)
    expect(sequentialMergeCost([1, 1, 1, 1, 1, 1, 1, 1])).toBe(28)
    expect(optimalMergeCost([8, 2, 5, 3, 7])).toBe(51)
    expect(sequentialMergeCost([8, 2, 5, 3, 7])).toBe(64)
    expect(optimalMergeCost(Array(12).fill(1))).toBe(33)
    for (const l of SORTING_LEVELS.filter((x) => x.kind === 'merge-plan')) expect(l.optimal).toBe(optimalMergeCost(l.sizes))
  })

  it('merge sort (n potência de 2) custa n·log₂n − n + 1', () => {
    for (const k of [1, 2, 3, 4, 5, 6]) {
      const n = 2 ** k
      expect(optimalMergeCost(Array(n).fill(1))).toBe(n * k - n + 1)
    }
  })

  it('nenhuma ordem de fusões aleatória vence o ótimo de Huffman', () => {
    const rng = mulberry32(17)
    for (const sizes of [[1, 1, 1, 1, 1, 1, 1, 1], [8, 2, 5, 3, 7]]) {
      const best = optimalMergeCost(sizes)
      for (let t = 0; t < 400; t++) {
        let s: PlanState = planInit(sizes, t)
        while (s.runs.length > 1) {
          const i = Math.floor(rng() * s.runs.length)
          let j = Math.floor(rng() * (s.runs.length - 1))
          if (j >= i) j++
          s = planMerge(s, s.runs[i].id, s.runs[j].id).state
        }
        expect(s.comparisons).toBeGreaterThanOrEqual(best)
      }
    }
  })

  it('a ordem final é consistente com todas as pesagens', () => {
    let s = planInit([2, 3, 1, 2], 5)
    const all: { x: number; y: number; lighter: number }[] = []
    while (s.runs.length > 1) {
      const r = planMerge(s, s.runs[0].id, s.runs[1].id)
      all.push(...r.steps)
      s = r.state
    }
    const w = revealWeights(s.runs[0].crates, 9)
    for (const st of all) {
      const heavier = st.lighter === st.x ? st.y : st.x
      expect(w[st.lighter]).toBeLessThan(w[heavier])
    }
    const order = s.runs[0].crates
    for (let i = 1; i < order.length; i++) expect(w[order[i]]).toBeGreaterThan(w[order[i - 1]])
  })
})

describe('Oficina 4 — fusão à mão', () => {
  it('jogada correta custa 7 pesagens e nenhuma falha', () => {
    let s = manualInit(4, 4, 1)
    while (!manualDone(s)) {
      const w = manualWeigh(s)
      if (w.ok) s = w.state
      const head = s.weighed ? s.weighed.lighter : (s.a[0] ?? s.b[0])
      const m = manualMove(s, head)
      expect(m.ok).toBe(true)
      s = m.state
    }
    expect(s.comparisons).toBe(7)
    expect(s.mistakes).toBe(0)
    expect(s.out).toHaveLength(8)
  })
  it('erros são detectados', () => {
    let s = manualInit(4, 4, 1)
    expect(manualMove(s, s.a[0]).ok).toBe(false) // sem pesar
    s = (manualWeigh(s) as { ok: true; state: typeof s }).state
    const heavier = s.weighed!.lighter === s.a[0] ? s.b[0] : s.a[0]
    const bad = manualMove(s, heavier)
    expect(bad.ok).toBe(false)
    expect(bad.state.mistakes).toBe(1)
    expect(manualMove(s, s.a[1]).ok).toBe(false) // não é cabeça
  })
  it('não pesa quando uma pilha está vazia', () => {
    const s = { ...manualInit(1, 3, 1), a: [] }
    const r = manualWeigh(s)
    expect(r.ok).toBe(false)
  })
})
