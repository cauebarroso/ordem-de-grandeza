/**
 * Funções de custo da forma f(n) = Σ coef · n^pow · (log₂ n)^log.
 * Avaliação exata (racional) sempre que possível; ponto flutuante só quando
 * há log₂ de um n que não é potência de 2 (valor irracional).
 */
import { add, cmp, mul, rat, toNumber, type Rational } from '../../lib/rational'
import { floorLog2, isPowerOfTwo } from '../../lib/math'

export interface Term {
  coef: Rational
  pow: number
  log: number
}

export interface AsymFn {
  terms: Term[]
  /** Texto para exibição, ex.: "2n² + 6n + 4". */
  label: string
}

export type Value = { exact: Rational; approx: number } | { exact: null; approx: number }

export function term(coef: Rational | number, pow: number, log = 0): Term {
  return { coef: typeof coef === 'number' ? rat(coef) : coef, pow, log }
}

export function fn(label: string, ...terms: Term[]): AsymFn {
  return { label, terms }
}

export function evaluate(f: AsymFn, n: number): Value {
  const needsLog = f.terms.some((t) => t.log > 0)
  if (!needsLog || isPowerOfTwo(n)) {
    const L = needsLog ? BigInt(floorLog2(n)) : 1n
    const N = BigInt(n)
    let acc = rat(0)
    for (const t of f.terms) {
      const v = mul(t.coef, rat(N ** BigInt(t.pow) * L ** BigInt(t.log)))
      acc = add(acc, v)
    }
    return { exact: acc, approx: toNumber(acc) }
  }
  const lg = Math.log2(n)
  let x = 0
  for (const t of f.terms) x += toNumber(t.coef) * n ** t.pow * lg ** t.log
  return { exact: null, approx: x }
}

/** Compara f(n) com c·g(n): −1 (menor), 0 (igual), 1 (maior). */
export function compareScaled(f: AsymFn, c: Rational, g: AsymFn, n: number): -1 | 0 | 1 {
  const fv = evaluate(f, n)
  const gv = evaluate(g, n)
  if (fv.exact && gv.exact) return cmp(fv.exact, mul(c, gv.exact))
  const lhs = fv.approx
  const rhs = toNumber(c) * gv.approx
  const tol = 1e-12 * Math.max(1, Math.abs(lhs), Math.abs(rhs))
  if (Math.abs(lhs - rhs) <= tol) return 0
  return lhs < rhs ? -1 : 1
}

/** Termo dominante: maior potência de n; empate → maior potência do log. */
export function dominant(f: AsymFn): Term {
  return f.terms.reduce((best, t) =>
    t.pow > best.pow || (t.pow === best.pow && t.log > best.log) ? t : best,
  )
}

/** lim_{n→∞} f(n)/g(n) ∈ [0, ∞]. Supõe coeficiente dominante positivo. */
export function ratioLimit(f: AsymFn, g: AsymFn): number {
  const df = dominant(f)
  const dg = dominant(g)
  if (df.pow !== dg.pow) return df.pow > dg.pow ? Infinity : 0
  if (df.log !== dg.log) return df.log > dg.log ? Infinity : 0
  return toNumber(df.coef) / toNumber(dg.coef)
}

export function ratio(f: AsymFn, g: AsymFn, n: number): number {
  return evaluate(f, n).approx / evaluate(g, n).approx
}
