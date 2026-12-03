import { describe, expect, it } from 'vitest'
import { NP_LEVELS, type CertificateLevel, type VaultLevel } from './levels'
import {
  allSolutions,
  bruteForceTries,
  configFromIndex,
  configIndex,
  forgedCertificate,
  litCount,
  maxLeversWithin,
  opens,
  plantedVault,
  verifyCertificate,
} from './sat'

const vaults = NP_LEVELS.filter((l): l is VaultLevel => l.kind === 'vault')

describe('Oficina 6 — cofres', () => {
  it('cada cofre tem solução única, a documentada', () => {
    const expected: Record<string, string> = { '6-1': '1010', '6-2': '00110011' }
    for (const v of vaults) {
      const sols = allSolutions(v.n, v.clauses)
      expect(sols, v.id).toHaveLength(1)
      expect(sols[0].toString(2).padStart(v.n, '0')).toBe(expected[v.id])
    }
  })
  it('o estado inicial (tudo abaixado) deixa lâmpadas apagadas', () => {
    for (const v of vaults) {
      const up = Array.from({ length: v.n }, () => false)
      expect(opens(v.clauses, up)).toBe(false)
      expect(v.clauses.length - litCount(v.clauses, up)).toBeGreaterThanOrEqual(3)
    }
  })
  it('subida gulosa (girar a alavanca que mais acende) trava no cofre do tesouro', () => {
    const v = vaults.find((x) => x.id === '6-2')!
    let up = Array.from({ length: v.n }, () => false)
    for (let step = 0; step < 50; step++) {
      const cur = litCount(v.clauses, up)
      let best: boolean[] | null = null
      let bestLit = cur
      for (let k = 0; k < v.n; k++) {
        const nxt = up.slice()
        nxt[k] = !nxt[k]
        const c = litCount(v.clauses, nxt)
        if (c > bestLit) {
          bestLit = c
          best = nxt
        }
      }
      if (!best) break
      up = best
    }
    expect(opens(v.clauses, up)).toBe(false)
  })
  it('ordem da força bruta e índices', () => {
    expect(configIndex([false, false, true, true, false, false, true, true])).toBe(0b00110011)
    expect(configFromIndex(4, 0b1010)).toEqual([true, false, true, false])
    expect(bruteForceTries(8, vaults[1].clauses)).toBe(0b00110011 + 1)
  })
  it('limites de engrenagens são alcançáveis pelo caminho mínimo', () => {
    // caminho mínimo visita (nº de alavancas a virar + 1) configurações
    expect(vaults[0].gearLimits[0]).toBeGreaterThanOrEqual(2 + 1)
    expect(vaults[1].gearLimits[0]).toBeGreaterThanOrEqual(4 + 1)
  })
})

describe('Oficina 6 — certificados e escala', () => {
  const cert = NP_LEVELS.find((l): l is CertificateLevel => l.kind === 'certificate')!
  it('certificado plantado é válido; o forjado é inválido', () => {
    const { clauses, secret } = plantedVault(cert.bigN, cert.bigM, cert.seed)
    expect(clauses).toHaveLength(170)
    const ok = verifyCertificate(clauses, secret)
    expect(ok.ok).toBe(true)
    expect(ok.ops).toBeLessThanOrEqual(3 * clauses.length)
    const forged = forgedCertificate(clauses, secret, cert.seed + 1)
    const bad = verifyCertificate(clauses, forged)
    expect(bad.ok).toBe(false)
    expect(bad.failedAt).not.toBeNull()
  })
  it('maior cofre abrível em 1 hora a 10⁹ testes/s é n = 41', () => {
    expect(maxLeversWithin(cert.budgetSeconds, cert.rate)).toBe(41)
    expect(2 ** 41 / 1e9).toBeLessThanOrEqual(3600)
    expect(2 ** 42 / 1e9).toBeGreaterThan(3600)
  })
  it('n = 100 leva ≈ 4,0 × 10¹³ anos', () => {
    const years = 2 ** 100 / 1e9 / (365.25 * 86400)
    expect(years).toBeGreaterThan(4.0e13)
    expect(years).toBeLessThan(4.1e13)
  })
})
