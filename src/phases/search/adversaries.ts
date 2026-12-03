/**
 * Adversários da Oficina 3 ("Duende do Pior Caso").
 * Todos respondem de forma CONSISTENTE com alguma entrada válida,
 * mas escolhem, entre as respostas possíveis, a que mais atrasa o jogador.
 */
import { mulberry32, randInt, type Rng } from '../../lib/rng'

/* ───────────────────────── Busca linear (gavetas sem ordem) ───────────────────────── */

export interface LinearState {
  n: number
  target: number
  /** índice → valor revelado */
  revealed: Record<number, number>
  probes: number
  found: number | null
  decoys: number[]
}

export function linearInit(n: number, seed: number): LinearState {
  const rng = mulberry32(seed)
  const target = randInt(rng, 1000, 9999)
  const used = new Set([target])
  const decoys: number[] = []
  while (decoys.length < n) {
    const v = randInt(rng, 1000, 9999)
    if (!used.has(v)) {
      used.add(v)
      decoys.push(v)
    }
  }
  return { n, target, revealed: {}, probes: 0, found: null, decoys }
}

export function linearProbe(s: LinearState, p: number): LinearState {
  if (s.found !== null || p < 0 || p >= s.n || p in s.revealed) return s
  const unopened = s.n - Object.keys(s.revealed).length
  if (unopened === 1) {
    // Só resta esta gaveta: o registro TEM de estar aqui.
    return { ...s, probes: s.probes + 1, found: p, revealed: { ...s.revealed, [p]: s.target } }
  }
  return { ...s, probes: s.probes + 1, revealed: { ...s.revealed, [p]: s.decoys[p] } }
}

/** Busca linear SEM adversário: posição do registro uniforme; varredura da esquerda para a direita. */
export function simulateLinearAverage(n: number, trials: number, seed: number) {
  const rng = mulberry32(seed)
  const histogram = Array.from({ length: n }, () => 0)
  let total = 0
  for (let t = 0; t < trials; t++) {
    const pos = Math.floor(rng() * n) // 0-based; varredura gasta pos + 1 aberturas
    histogram[pos]++
    total += pos + 1
  }
  return { histogram, mean: total / trials, best: 1, worst: n, expected: (n + 1) / 2 }
}

/* ───────────────────────── Busca em gavetas ordenadas ───────────────────────── */

export type ProbeVerdict = 'less' | 'greater' | 'found'

export interface BinaryProbe {
  p: number
  value: number
  verdict: ProbeVerdict
  /** Sondagem fora do intervalo ainda possível (desperdício). */
  wasted: boolean
  lo: number
  hi: number
}

export interface BinaryState {
  n: number
  target: number
  /** Intervalo de posições ainda possíveis para o registro (0-based, inclusivo). */
  lo: number
  hi: number
  revealed: Record<number, number>
  probes: number
  found: number | null
  history: BinaryProbe[]
  /** Valores crescentes à esquerda (< alvo) e à direita (> alvo) do registro. */
  leftVals: number[]
  rightVals: number[]
}

export function binaryInit(n: number, seed: number): BinaryState {
  const rng: Rng = mulberry32(seed)
  const gapsL = Array.from({ length: n }, () => randInt(rng, 3, 17))
  const gapsR = Array.from({ length: n }, () => randInt(rng, 3, 17))
  const totalL = gapsL.reduce((a, b) => a + b, 0)
  const target = totalL + randInt(rng, 40, 400)
  // leftVals[p] = alvo − Σ_{q ≥ p} gapsL[q]  (crescente em p, sempre < alvo)
  const leftVals = Array.from({ length: n }, () => 0)
  let acc = 0
  for (let p = n - 1; p >= 0; p--) {
    acc += gapsL[p]
    leftVals[p] = target - acc
  }
  // rightVals[p] = alvo + Σ_{q ≤ p} gapsR[q]  (crescente em p, sempre > alvo)
  const rightVals = Array.from({ length: n }, () => 0)
  acc = 0
  for (let p = 0; p < n; p++) {
    acc += gapsR[p]
    rightVals[p] = target + acc
  }
  return { n, target, lo: 0, hi: n - 1, revealed: {}, probes: 0, found: null, history: [], leftVals, rightVals }
}

export function binaryProbe(s: BinaryState, p: number): BinaryState {
  if (s.found !== null || p < 0 || p >= s.n || p in s.revealed) return s
  let { lo, hi } = s
  let value: number
  let verdict: ProbeVerdict
  let wasted = false
  let found: number | null = null
  if (p < lo) {
    value = s.leftVals[p]
    verdict = 'less'
    wasted = true
  } else if (p > hi) {
    value = s.rightVals[p]
    verdict = 'greater'
    wasted = true
  } else if (lo === hi) {
    value = s.target
    verdict = 'found'
    found = p
  } else if (p - lo >= hi - p) {
    // O Duende mantém a parte maior: o registro "fica" à esquerda.
    value = s.rightVals[p]
    verdict = 'greater'
    hi = p - 1
  } else {
    value = s.leftVals[p]
    verdict = 'less'
    lo = p + 1
  }
  const probe: BinaryProbe = { p, value, verdict, wasted, lo, hi }
  return {
    ...s,
    lo,
    hi,
    found,
    probes: s.probes + 1,
    revealed: { ...s.revealed, [p]: value },
    history: [...s.history, probe],
  }
}

/** Valores finais de todas as gavetas, consistentes com tudo que foi revelado (para o relatório). */
export function binaryFinalArray(s: BinaryState): number[] {
  const pos = s.found ?? s.lo
  return Array.from({ length: s.n }, (_, p) => (p < pos ? s.leftVals[p] : p > pos ? s.rightVals[p] : s.target))
}

/* ───────────────────────── Moeda falsa (balança de dois pratos) ───────────────────────── */

export type CoinOutcome = 'left-light' | 'right-light' | 'balanced'

export interface Weighing {
  left: number[]
  right: number[]
  outcome: CoinOutcome
  suspectsBefore: number
  suspectsAfter: number
}

export interface CoinState {
  n: number
  suspect: boolean[]
  weighings: Weighing[]
}

export function coinInit(n: number): CoinState {
  return { n, suspect: Array.from({ length: n }, () => true), weighings: [] }
}

export function suspectsOf(s: CoinState): number[] {
  return s.suspect.flatMap((v, i) => (v ? [i] : []))
}

export function coinWeigh(s: CoinState, left: number[], right: number[]): CoinState {
  if (left.length === 0 || left.length !== right.length) throw new Error('pratos devem ter o mesmo número de moedas')
  const L = new Set(left)
  const R = new Set(right)
  const sus = suspectsOf(s)
  const inL = sus.filter((i) => L.has(i))
  const inR = sus.filter((i) => R.has(i))
  const out = sus.filter((i) => !L.has(i) && !R.has(i))
  // O Duende escolhe o resultado que deixa MAIS suspeitas (empate: equilíbrio, depois esquerda).
  let outcome: CoinOutcome
  let keep: number[]
  if (out.length >= inL.length && out.length >= inR.length) {
    outcome = 'balanced'
    keep = out
  } else if (inL.length >= inR.length) {
    outcome = 'left-light'
    keep = inL
  } else {
    outcome = 'right-light'
    keep = inR
  }
  const keepSet = new Set(keep)
  const suspect = s.suspect.map((_, i) => keepSet.has(i))
  return {
    ...s,
    suspect,
    weighings: [...s.weighings, { left: [...left], right: [...right], outcome, suspectsBefore: sus.length, suspectsAfter: keep.length }],
  }
}

/** Acusar uma moeda: só é certo se ela for a única suspeita restante. */
export function coinAccuse(s: CoinState, coin: number): { correct: boolean; actualFake: number } {
  const sus = suspectsOf(s)
  if (sus.length === 1 && sus[0] === coin) return { correct: true, actualFake: coin }
  const other = sus.find((i) => i !== coin) ?? sus[0]
  return { correct: false, actualFake: other }
}
