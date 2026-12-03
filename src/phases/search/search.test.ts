import { describe, expect, it } from 'vitest'
import { ceilLog2, ceilLog3 } from '../../lib/math'
import { mulberry32 } from '../../lib/rng'
import {
  binaryFinalArray,
  binaryInit,
  binaryProbe,
  coinAccuse,
  coinInit,
  coinWeigh,
  linearInit,
  linearProbe,
  simulateLinearAverage,
  suspectsOf,
  type BinaryState,
} from './adversaries'
import { SEARCH_LEVELS } from './levels'

function playBinary(n: number, choose: (s: BinaryState) => number, seed = 7): BinaryState {
  let s = binaryInit(n, seed)
  while (s.found === null) s = binaryProbe(s, choose(s))
  return s
}
const middle = (s: BinaryState) => Math.floor((s.lo + s.hi) / 2)

describe('Oficina 3 — busca linear contra o Duende', () => {
  it('qualquer ordem de abertura precisa de n aberturas', () => {
    for (const order of [[...Array(12).keys()], [...Array(12).keys()].reverse()]) {
      let s = linearInit(12, 1)
      for (const p of order) s = linearProbe(s, p)
      expect(s.found).toBe(order[11])
      expect(s.probes).toBe(12)
      expect(s.revealed[order[11]]).toBe(s.target)
      // nenhuma isca é igual ao alvo
      for (const p of order.slice(0, 11)) expect(s.revealed[p]).not.toBe(s.target)
    }
  })
  it('caso médio simulado ≈ (n+1)/2', () => {
    const sim = simulateLinearAverage(12, 20000, 5)
    expect(sim.expected).toBe(6.5)
    expect(Math.abs(sim.mean - 6.5)).toBeLessThan(0.1)
  })
})

describe('Oficina 3 — busca em gavetas ordenadas contra o Duende', () => {
  it('dividir ao meio atinge exatamente ⌈log₂(n+1)⌉', () => {
    for (const n of [1, 2, 3, 7, 15, 31, 63, 127, 100, 1000]) {
      const s = playBinary(n, middle)
      expect(s.probes, `n=${n}`).toBe(ceilLog2(n + 1))
    }
  })
  it('nenhuma estratégia vence o limite inferior', () => {
    const rng = mulberry32(99)
    for (let trial = 0; trial < 300; trial++) {
      const s = playBinary(31, (st) => st.lo + Math.floor(rng() * (st.hi - st.lo + 1)), trial)
      expect(s.probes).toBeGreaterThanOrEqual(5)
    }
  })
  it('varrer da esquerda para a direita custa n', () => {
    expect(playBinary(31, (s) => s.lo).probes).toBe(31)
  })
  it('tudo o que é revelado é consistente com um vetor ordenado', () => {
    const rng = mulberry32(3)
    for (let trial = 0; trial < 200; trial++) {
      let s = binaryInit(63, trial)
      while (s.found === null) {
        const p = Math.floor(rng() * 63)
        s = binaryProbe(s, p)
      }
      const arr = binaryFinalArray(s)
      for (let i = 1; i < arr.length; i++) expect(arr[i]).toBeGreaterThan(arr[i - 1])
      for (const [p, v] of Object.entries(s.revealed)) expect(arr[Number(p)]).toBe(v)
      expect(arr[s.found!]).toBe(s.target)
    }
  })
  it('sondar fora do intervalo é marcado como desperdício', () => {
    let s = binaryInit(31, 1)
    s = binaryProbe(s, 15) // meio: Duende deixa a ficha à esquerda (empate → esquerda)
    expect(s.hi).toBe(14)
    s = binaryProbe(s, 20)
    expect(s.history[1].wasted).toBe(true)
  })
})

function thirds(sus: number[]) {
  const k = Math.ceil(sus.length / 3)
  return { left: sus.slice(0, k), right: sus.slice(k, 2 * k) }
}

describe('Oficina 3 — moeda falsa', () => {
  it('dividir em terços resolve 27 moedas em 3 pesagens', () => {
    let s = coinInit(27)
    while (suspectsOf(s).length > 1) {
      const { left, right } = thirds(suspectsOf(s))
      s = coinWeigh(s, left, right)
    }
    expect(s.weighings).toHaveLength(ceilLog3(27))
    expect(coinAccuse(s, suspectsOf(s)[0]).correct).toBe(true)
  })
  it('dividir ao meio custa mais contra o Duende', () => {
    let s = coinInit(27)
    while (suspectsOf(s).length > 1) {
      const sus = suspectsOf(s)
      const h = Math.floor(sus.length / 2)
      s = coinWeigh(s, sus.slice(0, h), sus.slice(h, 2 * h))
    }
    expect(s.weighings.length).toBeGreaterThan(3)
  })
  it('acusar sem certeza falha e o Duende aponta outra suspeita', () => {
    const s = coinWeigh(coinInit(27), [0, 1, 2, 3, 4, 5, 6, 7, 8], [9, 10, 11, 12, 13, 14, 15, 16, 17])
    const r = coinAccuse(s, suspectsOf(s)[0])
    expect(r.correct).toBe(false)
    expect(suspectsOf(s)).toContain(r.actualFake)
  })
  it('pratos desiguais são rejeitados', () => {
    expect(() => coinWeigh(coinInit(9), [0, 1], [2])).toThrow('pratos devem ter o mesmo número de moedas')
  })
})

describe('Oficina 3 — níveis', () => {
  it('orçamentos e ótimos coerentes', () => {
    for (const l of SEARCH_LEVELS) {
      const sortedOpt = l.kind === 'drawer-search' && l.mode === 'sorted' ? ceilLog2(l.n + 1) : l.n
      const expected = l.kind === 'drawer-search' ? sortedOpt : ceilLog3(l.n)
      expect(l.optimal, l.id).toBe(expected)
      expect(l.budget).toBeGreaterThanOrEqual(l.optimal)
    }
  })
})
