/**
 * Números racionais exatos sobre BigInt.
 * Usados para comparar f(n) com c·g(n) sem erro de arredondamento
 * (igualdades de fronteira precisam ser decididas corretamente).
 */
export interface Rational {
  readonly n: bigint
  readonly d: bigint // sempre > 0, e gcd(n, d) = 1
}

function gcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a
  let y = b < 0n ? -b : b
  while (y !== 0n) {
    const t = x % y
    x = y
    y = t
  }
  return x
}

export function rat(n: bigint | number, d: bigint | number = 1n): Rational {
  let nn = typeof n === 'bigint' ? n : BigInt(n)
  let dd = typeof d === 'bigint' ? d : BigInt(d)
  if (dd === 0n) throw new RangeError('denominador zero')
  if (dd < 0n) {
    nn = -nn
    dd = -dd
  }
  const g = gcd(nn, dd) || 1n
  return { n: nn / g, d: dd / g }
}

export const ZERO = rat(0)
export const ONE = rat(1)

export const add = (a: Rational, b: Rational): Rational => rat(a.n * b.d + b.n * a.d, a.d * b.d)
export const sub = (a: Rational, b: Rational): Rational => rat(a.n * b.d - b.n * a.d, a.d * b.d)
export const mul = (a: Rational, b: Rational): Rational => rat(a.n * b.n, a.d * b.d)
export const div = (a: Rational, b: Rational): Rational => {
  if (b.n === 0n) throw new RangeError('divisão por zero')
  return rat(a.n * b.d, a.d * b.n)
}

/** -1, 0 ou 1 */
export function cmp(a: Rational, b: Rational): -1 | 0 | 1 {
  const l = a.n * b.d
  const r = b.n * a.d
  return l < r ? -1 : l > r ? 1 : 0
}

export function toNumber(a: Rational): number {
  const q = a.n / a.d
  const r = a.n % a.d
  return Number(q) + Number(r) / Number(a.d)
}

/** Converte "2,5", "2.5", "1/4", "3" em racional exato. */
export function parseRational(text: string): Rational | null {
  const s = text.trim().replace(',', '.')
  if (/^-?\d+\/\d+$/.test(s)) {
    const [a, b] = s.split('/')
    if (BigInt(b) === 0n) return null
    return rat(BigInt(a), BigInt(b))
  }
  if (/^-?\d+(\.\d+)?$/.test(s)) {
    const [int, frac = ''] = s.split('.')
    const d = 10n ** BigInt(frac.length)
    const sign = int.startsWith('-') ? -1n : 1n
    const absInt = BigInt(int.replace('-', ''))
    return rat(sign * (absInt * d + BigInt(frac || '0')), d)
  }
  return null
}

export function isInteger(a: Rational): boolean {
  return a.d === 1n
}
