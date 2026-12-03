import { describe, expect, it } from 'vitest'
import { add, cmp, div, mul, parseRational, rat, sub, toNumber } from './rational'
import { ceilLog2, ceilLog3, floorLog2, isPowerOfTwo, log2, popcount } from './math'
import { fmtDuration, fmtInt, fmtSci, listPt } from './format'
import { mulberry32 } from './rng'

describe('racionais exatos', () => {
  it('normaliza e opera', () => {
    expect(rat(2, 4)).toEqual(rat(1, 2))
    expect(rat(1, -2)).toEqual(rat(-1, 2))
    expect(add(rat(1, 3), rat(1, 6))).toEqual(rat(1, 2))
    expect(sub(rat(1, 2), rat(1, 3))).toEqual(rat(1, 6))
    expect(mul(rat(2, 3), rat(3, 4))).toEqual(rat(1, 2))
    expect(div(rat(1, 2), rat(1, 4))).toEqual(rat(2))
  })
  it('compara exatamente onde o ponto flutuante falharia', () => {
    expect(cmp(add(parseRational('0,1')!, parseRational('0.2')!), parseRational('0.3')!)).toBe(0)
    expect(cmp(rat(1, 3), rat(333, 1000))).toBe(1)
  })
  it('interpreta textos', () => {
    expect(parseRational('2,5')).toEqual(rat(5, 2))
    expect(parseRational('1/4')).toEqual(rat(1, 4))
    expect(parseRational('-3')).toEqual(rat(-3))
    expect(parseRational('abc')).toBeNull()
    expect(parseRational('1/0')).toBeNull()
    expect(toNumber(rat(1, 4))).toBe(0.25)
  })
})

describe('matemática inteira', () => {
  it('logaritmos inteiros', () => {
    expect(floorLog2(1)).toBe(0)
    expect(floorLog2(64)).toBe(6)
    expect(floorLog2(1000)).toBe(9)
    expect(ceilLog2(128)).toBe(7)
    expect(ceilLog2(32)).toBe(5)
    expect(ceilLog2(33)).toBe(6)
    expect(ceilLog3(27)).toBe(3)
    expect(ceilLog3(28)).toBe(4)
    expect(isPowerOfTwo(1024)).toBe(true)
    expect(isPowerOfTwo(1000)).toBe(false)
    expect(log2(16)).toBe(4)
    expect(popcount(6)).toBe(2)
    expect(popcount(1024)).toBe(1)
  })
})

describe('formatação pt-BR', () => {
  it('formata números e listas', () => {
    expect(fmtInt(1234567)).toBe('1.234.567')
    expect(fmtSci(1.2676506e30)).toBe('1,27 × 10³⁰')
    expect(fmtSci(9.999e5)).toBe('999.900')
    expect(fmtDuration(30)).toBe('30 s')
    expect(fmtDuration(3600 * 2)).toBe('2 h')
    expect(listPt([])).toBe('')
    expect(listPt(['Ana'])).toBe('Ana')
    expect(listPt(['Ana', 'Bia'])).toBe('Ana e Bia')
    expect(listPt(['Ana', 'Bia', 'Caio'])).toBe('Ana, Bia e Caio')
  })
})

describe('PRNG com semente', () => {
  it('é reprodutível', () => {
    const a = mulberry32(42)
    const b = mulberry32(42)
    for (let i = 0; i < 10; i++) expect(a()).toBe(b())
  })
})
