import { describe, expect, it } from 'vitest'
import { rat, toNumber } from '../../lib/rational'
import { evaluate, fn, ratio, ratioLimit, term } from './fn'
import { ASYMPTOTIC_LEVELS, C_VALUES } from './levels'
import { firstViolation, refutesAt, verifyWitness } from './verify'

const byId = (id: string) => ASYMPTOTIC_LEVELS.find((l) => l.id === id)!

describe('Oficina 2 — avaliação de funções', () => {
  it('avalia polinômios exatamente', () => {
    const f = fn('n(n−1)/2', term(rat(1, 2), 2), term(rat(-1, 2), 1))
    expect(evaluate(f, 2).exact).toEqual(rat(1))
    expect(evaluate(f, 10).approx).toBe(45)
  })
  it('log₂ exato em potências de 2', () => {
    const f = fn('n log n', term(1, 1, 1))
    expect(evaluate(f, 16).exact).toEqual(rat(64))
    expect(evaluate(f, 10).exact).toBeNull()
  })
  it('limites da razão', () => {
    expect(ratioLimit(byId('2-1').f, byId('2-1').g)).toBe(3)
    expect(ratioLimit(byId('2-3').f, byId('2-3').g)).toBe(Infinity)
    expect(ratioLimit(byId('2-4').f, byId('2-4').g)).toBe(0.5)
    expect(ratioLimit(byId('2-6').f, byId('2-6').g)).toBe(0)
  })
})

describe('Oficina 2 — premissas do verificador', () => {
  it('cada f é não negativa e cada g é positiva para n ≥ 1', () => {
    for (const l of ASYMPTOTIC_LEVELS) {
      for (let n = 1; n <= 2000; n++) {
        expect(evaluate(l.f, n).approx, `${l.id} f(${n})`).toBeGreaterThanOrEqual(0)
        expect(evaluate(l.g, n).approx, `${l.id} g(${n})`).toBeGreaterThan(0)
      }
    }
  })

  it('r(n) = f/g é monótona a partir de tail.from (checado até 10⁶)', () => {
    for (const l of ASYMPTOTIC_LEVELS) {
      let prev = ratio(l.f, l.g, l.tail.from)
      const step = (n: number) => (n < 100_000 ? n + 1 : Math.floor(n * 1.001))
      for (let n = step(l.tail.from); n <= 1_000_000; n = step(n)) {
        const r = ratio(l.f, l.g, n)
        const monotone = l.tail.trend === 'dec' ? r < prev : r > prev
        expect(monotone, `${l.id} n=${n}`).toBe(true)
        prev = r
      }
    }
  })

  it('alavanca c contém as constantes das soluções documentadas', () => {
    const has = (a: number, b = 1) => C_VALUES.some((c) => c.n * BigInt(b) === BigInt(a) * c.d)
    for (const [a, b] of [[4, 1], [3, 1], [11, 1], [12, 1], [1, 4], [2, 1], [1, 1]] as const) expect(has(a, b)).toBe(true)
  })
})

describe('Oficina 2 — veredictos', () => {
  it('testemunhas de exemplo são válidas e alegações verdadeiras têm prova', () => {
    for (const l of ASYMPTOTIC_LEVELS.filter((x) => x.truth)) {
      expect(verifyWitness(l.claim, l.f, l.g, l.example!, l.tail).ok, l.id).toBe(true)
      // o Duende, no modo refutar, só propõe testemunhas válidas
      for (const w of l.rounds) expect(verifyWitness(l.claim, l.f, l.g, w, l.tail).ok, l.id).toBe(true)
    }
  })

  it('posição inicial das alavancas é sempre inválida', () => {
    for (const l of ASYMPTOTIC_LEVELS) expect(verifyWitness(l.claim, l.f, l.g, l.start, l.tail).ok, l.id).toBe(false)
  })

  it('alegações falsas: nenhuma testemunha da grade resiste', () => {
    for (const l of ASYMPTOTIC_LEVELS.filter((x) => !x.truth)) {
      for (const c of C_VALUES) {
        for (const n0 of [1, 10, 100, 10_000]) {
          const w = l.claim === 'Θ' ? { c1: c, c2: rat(100), n0 } : { c, n0 }
          expect(verifyWitness(l.claim, l.f, l.g, w, l.tail).ok, `${l.id} c=${toNumber(c)} n0=${n0}`).toBe(false)
        }
      }
    }
  })

  it('casos-limite documentados', () => {
    const l1 = byId('2-1')
    expect(verifyWitness('O', l1.f, l1.g, { c: rat(4), n0: 7 }, l1.tail).failure).toEqual({ n: 7, side: 'upper' })
    expect(verifyWitness('O', l1.f, l1.g, { c: rat(11), n0: 1 }, l1.tail).ok).toBe(true)
    const l2 = byId('2-2')
    expect(verifyWitness('O', l2.f, l2.g, { c: rat(3), n0: 6 }, l2.tail).ok).toBe(false)
    expect(verifyWitness('O', l2.f, l2.g, { c: rat(12), n0: 1 }, l2.tail).ok).toBe(true)
    // Armadilha da janela: c = 15 vale até 60 e falha em 61
    const l3 = byId('2-3')
    expect(firstViolation('upper', l3.f, l3.g, rat(15), 1, l3.tail)).toBe(61)
    expect(firstViolation('upper', l3.f, l3.g, rat(20), 1, l3.tail)).toBe(81)
    // Ω: c = 1/4 vale desde 2, falha em 1; c = 1/2 nunca vale
    const l4 = byId('2-4')
    expect(verifyWitness('Ω', l4.f, l4.g, { c: rat(1, 4), n0: 1 }, l4.tail).failure?.n).toBe(1)
    expect(verifyWitness('Ω', l4.f, l4.g, { c: rat(1, 2), n0: 1000 }, l4.tail).ok).toBe(false)
    const l5 = byId('2-5')
    expect(verifyWitness('Θ', l5.f, l5.g, { c1: rat(1), c2: rat(3), n0: 1 }, l5.tail).ok).toBe(true)
    expect(verifyWitness('Θ', l5.f, l5.g, { c1: rat(5, 2), c2: rat(3), n0: 2 }, l5.tail).ok).toBe(false)
  })

  it('rodadas do Duende em alegações falsas têm os contraexemplos mínimos documentados', () => {
    const l3 = byId('2-3')
    expect(l3.rounds.map((w) => firstViolation('upper', l3.f, l3.g, w.c!, w.n0, l3.tail))).toEqual([21, 161, 4001])
    const l6 = byId('2-6')
    const mins = l6.rounds.map((w) => firstViolation('lower', l6.f, l6.g, w.c1!, w.n0, l6.tail))
    expect(mins[0]).toBe(17)
    expect(mins[1]).toBe(144)
    expect(mins[2]).toBeGreaterThan(990)
    expect(mins[2]).toBeLessThan(1000)
    // n = 16 é igualdade (não viola): 16·4 = 64 = 16²/4
    expect(refutesAt('Θ', l6.f, l6.g, l6.rounds[0], 16).ok).toBe(false)
    expect(refutesAt('Θ', l6.f, l6.g, l6.rounds[0], 17)).toEqual({ ok: true, side: 'lower' })
    // o lado de cima (c₂ = 1) nunca cai
    for (let n = 1; n < 5000; n++) expect(refutesAt('Θ', l6.f, l6.g, l6.rounds[0], n).side).not.toBe('upper')
  })

  it('refutação exige n ≥ n₀', () => {
    const l3 = byId('2-3')
    expect(refutesAt('O', l3.f, l3.g, { c: rat(5), n0: 30 }, 25).ok).toBe(false)
    expect(refutesAt('O', l3.f, l3.g, { c: rat(5), n0: 30 }, 30).ok).toBe(true)
  })
})
