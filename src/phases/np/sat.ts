/**
 * Cofres da Ordem = fórmulas SAT em forma normal conjuntiva.
 * Alavanca = variável (cima = verdadeiro). Lâmpada = cláusula (acende se alguma condição vale).
 */
import { mulberry32, randInt } from '../../lib/rng'

/** Literal: +v (alavanca v para cima) ou −v (para baixo); variáveis numeradas a partir de 1. */
export type Literal = number
export type Clause = Literal[]

export const LEVER_NAMES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

export function literalHolds(lit: Literal, up: readonly boolean[]): boolean {
  const v = Math.abs(lit) - 1
  return lit > 0 ? up[v] : !up[v]
}

export function clauseLit(c: Clause, up: readonly boolean[]): boolean {
  return c.some((l) => literalHolds(l, up))
}

export function litCount(clauses: readonly Clause[], up: readonly boolean[]): number {
  return clauses.filter((c) => clauseLit(c, up)).length
}

export function opens(clauses: readonly Clause[], up: readonly boolean[]): boolean {
  return clauses.every((c) => clauseLit(c, up))
}

/** Configuração como inteiro: alavanca A é o bit mais significativo (ordem da força bruta). */
export function configIndex(up: readonly boolean[]): number {
  return up.reduce((acc, b) => acc * 2 + (b ? 1 : 0), 0)
}

export function configFromIndex(n: number, idx: number): boolean[] {
  return Array.from({ length: n }, (_, k) => Math.floor(idx / 2 ** (n - 1 - k)) % 2 === 1)
}

export function allSolutions(n: number, clauses: readonly Clause[]): number[] {
  const out: number[] = []
  for (let idx = 0; idx < 2 ** n; idx++) if (opens(clauses, configFromIndex(n, idx))) out.push(idx)
  return out
}

/** Quantas configurações a força bruta testa (em ordem binária) até abrir o cofre. */
export function bruteForceTries(n: number, clauses: readonly Clause[]): number {
  for (let idx = 0; idx < 2 ** n; idx++) if (opens(clauses, configFromIndex(n, idx))) return idx + 1
  return 2 ** n
}

export function literalLabel(lit: Literal): { lever: string; up: boolean } {
  return { lever: LEVER_NAMES[Math.abs(lit) - 1], up: lit > 0 }
}

/** Verificação passo a passo de um certificado: operações gastas e primeira lâmpada apagada. */
export function verifyCertificate(clauses: readonly Clause[], up: readonly boolean[]): { ok: boolean; ops: number; failedAt: number | null } {
  let ops = 0
  for (let k = 0; k < clauses.length; k++) {
    let lit = false
    for (const l of clauses[k]) {
      ops++
      if (literalHolds(l, up)) {
        lit = true
        break
      }
    }
    if (!lit) return { ok: false, ops, failedAt: k }
  }
  return { ok: true, ops, failedAt: null }
}

/**
 * Grande cofre com solução "plantada": gera cláusulas aleatórias de 3 literais
 * e mantém apenas as satisfeitas pela configuração secreta.
 */
export function plantedVault(n: number, m: number, seed: number): { clauses: Clause[]; secret: boolean[] } {
  const rng = mulberry32(seed)
  const secret = Array.from({ length: n }, () => rng() < 0.5)
  const clauses: Clause[] = []
  while (clauses.length < m) {
    const vars = new Set<number>()
    while (vars.size < 3) vars.add(randInt(rng, 1, n))
    const c = [...vars].map((v) => (rng() < 0.5 ? v : -v))
    if (clauseLit(c, secret)) clauses.push(c)
  }
  return { clauses, secret }
}

/** Certificado falso: a configuração secreta com algumas alavancas trocadas, que apaga ao menos uma lâmpada. */
export function forgedCertificate(clauses: readonly Clause[], secret: readonly boolean[], seed: number): boolean[] {
  const rng = mulberry32(seed)
  for (let attempt = 0; attempt < 1000; attempt++) {
    const forged = secret.slice()
    const flips = 1 + Math.floor(rng() * 3)
    for (let k = 0; k < flips; k++) {
      const v = Math.floor(rng() * forged.length)
      forged[v] = !forged[v]
    }
    if (!opens(clauses, forged)) return forged
  }
  throw new Error('não foi possível forjar certificado')
}

/** Maior n tal que 2ⁿ configurações cabem no tempo, a `rate` configurações por segundo. */
export function maxLeversWithin(seconds: number, rate: number): number {
  let n = 0
  while (2 ** (n + 1) / rate <= seconds) n++
  return n
}
