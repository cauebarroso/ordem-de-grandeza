/**
 * Verificador do Tribunal: decide "∀ n ≥ n₀: f(n) ≤ c·g(n)" (e o análogo para ≥)
 * de forma exata, inclusive além da janela visível do gráfico.
 *
 * Premissa (documentada e testada para cada alegação): a razão r(n) = f(n)/g(n)
 * é monótona a partir de `tail.from`, com tendência `tail.trend`, e converge para
 * L = ratioLimit(f, g) ∈ [0, ∞].
 */
import { cmp, type Rational } from '../../lib/rational'
import { compareScaled, ratioLimit, type AsymFn } from './fn'
import { toNumber } from '../../lib/rational'

export interface Tail {
  from: number
  trend: 'inc' | 'dec'
}

export type Side = 'upper' | 'lower'

/** n máximo explorado na busca exponencial (muito além de qualquer contraexemplo dos níveis). */
const SEARCH_CAP = 2 ** 40

function violates(side: Side, f: AsymFn, c: Rational, g: AsymFn, n: number): boolean {
  const k = compareScaled(f, c, g, n)
  return side === 'upper' ? k > 0 : k < 0
}

/**
 * Primeiro n ≥ n₀ que viola o lado pedido, ou null se a desigualdade vale para todo n ≥ n₀.
 * upper: f(n) ≤ c·g(n);  lower: f(n) ≥ c·g(n).
 */
export function firstViolation(side: Side, f: AsymFn, g: AsymFn, c: Rational, n0: number, tail: Tail): number | null {
  const start = Math.max(1, Math.floor(n0))
  const T = Math.max(start, tail.from)
  for (let n = start; n <= T; n++) {
    if (violates(side, f, c, g, n)) return n
  }
  // Além de T, r(n) é monótona.
  const L = ratioLimit(f, g)
  const cNum = toNumber(c)
  const safe =
    side === 'upper'
      ? tail.trend === 'dec' || (Number.isFinite(L) && L <= cNum)
      : tail.trend === 'inc' || L >= cNum
  if (safe) return null
  // Existe violação: busca exponencial e depois binária no trecho monótono.
  let lo = T
  let hi = T + 1
  while (!violates(side, f, c, g, hi)) {
    lo = hi
    hi = Math.min(hi * 2, SEARCH_CAP)
    if (hi === SEARCH_CAP && !violates(side, f, c, g, hi)) return null
  }
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2)
    if (violates(side, f, c, g, mid)) hi = mid
    else lo = mid
  }
  return hi
}

export type Claim = 'O' | 'Ω' | 'Θ'

export interface Witness {
  /** Para O e Ω: c. Para Θ: c₁ (inferior) e c₂ (superior). */
  c?: Rational
  c1?: Rational
  c2?: Rational
  n0: number
}

export interface VerifyResult {
  ok: boolean
  /** Primeiro contraexemplo encontrado (se houver) e qual lado falhou. */
  failure?: { n: number; side: Side }
}

export function verifyWitness(claim: Claim, f: AsymFn, g: AsymFn, w: Witness, tail: Tail): VerifyResult {
  const checks: { side: Side; c: Rational }[] = []
  if (claim === 'O') checks.push({ side: 'upper', c: w.c! })
  if (claim === 'Ω') checks.push({ side: 'lower', c: w.c! })
  if (claim === 'Θ') {
    checks.push({ side: 'lower', c: w.c1! })
    checks.push({ side: 'upper', c: w.c2! })
  }
  let first: { n: number; side: Side } | undefined
  for (const { side, c } of checks) {
    const n = firstViolation(side, f, g, c, w.n0, tail)
    if (n !== null && (!first || n < first.n)) first = { n, side }
  }
  return first ? { ok: false, failure: first } : { ok: true }
}

/** O ponto n refuta as testemunhas w? (n ≥ n₀ e alguma desigualdade falha em n). */
export function refutesAt(claim: Claim, f: AsymFn, g: AsymFn, w: Witness, n: number): { ok: boolean; side?: Side } {
  if (!Number.isInteger(n) || n < w.n0) return { ok: false }
  if (claim === 'O' || claim === 'Θ') {
    const c = claim === 'O' ? w.c! : w.c2!
    if (compareScaled(f, c, g, n) > 0) return { ok: true, side: 'upper' }
  }
  if (claim === 'Ω' || claim === 'Θ') {
    const c = claim === 'Ω' ? w.c! : w.c1!
    if (compareScaled(f, c, g, n) < 0) return { ok: true, side: 'lower' }
  }
  return { ok: false }
}

export function sameWitnessValues(a: Rational, b: Rational): boolean {
  return cmp(a, b) === 0
}
