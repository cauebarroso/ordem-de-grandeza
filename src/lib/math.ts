/** ⌊log₂ n⌋ para inteiro n ≥ 1 (exato, sem ponto flutuante). */
export function floorLog2(n: number): number {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`floorLog2: n inválido (${n})`)
  let k = -1
  let m = n
  while (m >= 1) {
    m = Math.floor(m / 2)
    k++
  }
  return k
}

/** ⌈log₂ n⌉ para inteiro n ≥ 1. */
export function ceilLog2(n: number): number {
  const f = floorLog2(n)
  return 2 ** f === n ? f : f + 1
}

/** ⌈log₃ n⌉ para inteiro n ≥ 1. */
export function ceilLog3(n: number): number {
  let k = 0
  let p = 1
  while (p < n) {
    p *= 3
    k++
  }
  return k
}

export function isPowerOfTwo(n: number): boolean {
  return Number.isInteger(n) && n >= 1 && 2 ** floorLog2(n) === n
}

/** log₂ n, exato quando n é potência de 2. */
export function log2(n: number): number {
  return isPowerOfTwo(n) ? floorLog2(n) : Math.log2(n)
}

/** Número de bits 1 na representação binária de n ≥ 0. */
export function popcount(n: number): number {
  let c = 0
  let m = n
  while (m > 0) {
    c += m % 2
    m = Math.floor(m / 2)
  }
  return c
}

export function sum(xs: readonly number[]): number {
  let s = 0
  for (const x of xs) s += x
  return s
}

export function clamp(x: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, x))
}
