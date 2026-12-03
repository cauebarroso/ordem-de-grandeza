/**
 * Oficina 4 — caixas com pesos ocultos, pilhas ordenadas e fusões.
 *
 * Adversário: ao comparar as cabeças de duas pilhas, sai a caixa da pilha com MAIS
 * caixas restantes. Nenhuma pilha esvazia cedo, então fundir pilhas de tamanhos a e b
 * custa exatamente a + b − 1 pesagens (o pior caso da intercalação). É consistente
 * porque pilhas distintas nunca foram comparadas entre si: qualquer intercalação é possível.
 */
import { mulberry32, randInt } from '../../lib/rng'

export interface MergeStep {
  x: number
  y: number
  lighter: number
}

/** Escolhe qual cabeça "é mais leve" segundo o adversário. */
function adversaryPick(aRemaining: number, bRemaining: number, tie: () => number): 'a' | 'b' {
  if (aRemaining !== bRemaining) return aRemaining > bRemaining ? 'a' : 'b'
  return tie() < 0.5 ? 'a' : 'b'
}

export function adversarialMerge(a: readonly number[], b: readonly number[], seed = 1): { result: number[]; steps: MergeStep[] } {
  const rng = mulberry32(seed)
  const result: number[] = []
  const steps: MergeStep[] = []
  let i = 0
  let j = 0
  while (i < a.length && j < b.length) {
    const side = adversaryPick(a.length - i, b.length - j, rng)
    const lighter = side === 'a' ? a[i] : b[j]
    steps.push({ x: a[i], y: b[j], lighter })
    result.push(lighter)
    if (side === 'a') i++
    else j++
  }
  while (i < a.length) result.push(a[i++])
  while (j < b.length) result.push(b[j++])
  return { result, steps }
}

/* ───────────────────────── Plano de fusões (níveis 4.2 e 4.3) ───────────────────────── */

export interface TreeNode {
  id: number
  size: number
  children?: [number, number]
  cost?: number
  /** Ordem em que a fusão aconteceu (1, 2, …). */
  order?: number
}

export interface PlanState {
  runs: { id: number; crates: number[] }[]
  nodes: Record<number, TreeNode>
  comparisons: number
  merges: number
  nextId: number
  seed: number
  totalCrates: number
}

export function planInit(sizes: readonly number[], seed: number): PlanState {
  let crate = 0
  const runs = sizes.map((size, id) => ({ id, crates: Array.from({ length: size }, () => crate++) }))
  const nodes: Record<number, TreeNode> = {}
  for (const r of runs) nodes[r.id] = { id: r.id, size: r.crates.length }
  return { runs, nodes, comparisons: 0, merges: 0, nextId: runs.length, seed, totalCrates: crate }
}

export function mergeCost(a: number, b: number): number {
  return a + b - 1
}

export function planMerge(s: PlanState, aId: number, bId: number): { state: PlanState; steps: MergeStep[]; result: number[] } {
  const a = s.runs.find((r) => r.id === aId)
  const b = s.runs.find((r) => r.id === bId)
  if (!a || !b || aId === bId) throw new Error('pilhas inválidas')
  const { result, steps } = adversarialMerge(a.crates, b.crates, s.seed + s.merges * 7919)
  const id = s.nextId
  const node: TreeNode = { id, size: result.length, children: [aId, bId], cost: steps.length, order: s.merges + 1 }
  const runs = s.runs.filter((r) => r.id !== aId && r.id !== bId)
  // a nova pilha ocupa o lugar da primeira selecionada
  const at = s.runs.findIndex((r) => r.id === aId || r.id === bId)
  runs.splice(at, 0, { id, crates: result })
  return {
    state: { ...s, runs, nodes: { ...s.nodes, [id]: node }, comparisons: s.comparisons + steps.length, merges: s.merges + 1, nextId: id + 1 },
    steps,
    result,
  }
}

/** Custo mínimo para fundir todas as pilhas (guloso de Huffman: sempre as duas menores). */
export function optimalMergeCost(sizes: readonly number[]): number {
  const heap = [...sizes].sort((x, y) => x - y)
  let cost = 0
  while (heap.length > 1) {
    const a = heap.shift()!
    const b = heap.shift()!
    cost += mergeCost(a, b)
    const s = a + b
    const at = heap.findIndex((v) => v > s)
    if (at === -1) heap.push(s)
    else heap.splice(at, 0, s)
  }
  return cost
}

/** Custo de fundir na ordem dada, sempre acumulando numa única pilha (como a inserção). */
export function sequentialMergeCost(sizes: readonly number[]): number {
  let acc = sizes[0]
  let cost = 0
  for (const s of sizes.slice(1)) {
    cost += mergeCost(acc, s)
    acc += s
  }
  return cost
}

/** Pesos finais consistentes com a ordem descoberta (para revelar no relatório). */
export function revealWeights(order: readonly number[], seed: number): Record<number, number> {
  const rng = mulberry32(seed)
  const w: Record<number, number> = {}
  let x = randInt(rng, 110, 160)
  for (const c of order) {
    w[c] = x
    x += randInt(rng, 9, 41)
  }
  return w
}

export function crateLabel(i: number): string {
  return String.fromCharCode(65 + (i % 26)) + (i >= 26 ? String(Math.floor(i / 26)) : '')
}

/* ───────────────────────── Fusão à mão (nível 4.1) ───────────────────────── */

export interface ManualState {
  a: number[]
  b: number[]
  out: number[]
  comparisons: number
  mistakes: number
  /** Resultado da última pesagem das cabeças atuais (se ainda válida). */
  weighed: MergeStep | null
  seed: number
}

export function manualInit(sizeA: number, sizeB: number, seed: number): ManualState {
  const a = Array.from({ length: sizeA }, (_, i) => i)
  const b = Array.from({ length: sizeB }, (_, i) => sizeA + i)
  return { a, b, out: [], comparisons: 0, mistakes: 0, weighed: null, seed }
}

export type WeighResult = { ok: true; state: ManualState } | { ok: false; reason: 'empty' | 'already' }

export function manualWeigh(s: ManualState): WeighResult {
  if (s.a.length === 0 || s.b.length === 0) return { ok: false, reason: 'empty' }
  if (s.weighed) return { ok: false, reason: 'already' }
  const rng = mulberry32(s.seed + s.comparisons * 104729)
  const side = adversaryPick(s.a.length, s.b.length, rng)
  const lighter = side === 'a' ? s.a[0] : s.b[0]
  return { ok: true, state: { ...s, comparisons: s.comparisons + 1, weighed: { x: s.a[0], y: s.b[0], lighter } } }
}

export type MoveResult =
  | { ok: true; state: ManualState }
  | { ok: false; state: ManualState; reason: 'not-head' | 'unknown' | 'heavier' }

export function manualMove(s: ManualState, crate: number): MoveResult {
  const isHeadA = s.a[0] === crate
  const isHeadB = s.b[0] === crate
  if (!isHeadA && !isHeadB) return { ok: false, state: { ...s, mistakes: s.mistakes + 1 }, reason: 'not-head' }
  const otherEmpty = isHeadA ? s.b.length === 0 : s.a.length === 0
  if (!otherEmpty) {
    if (!s.weighed) return { ok: false, state: { ...s, mistakes: s.mistakes + 1 }, reason: 'unknown' }
    if (s.weighed.lighter !== crate) return { ok: false, state: { ...s, mistakes: s.mistakes + 1 }, reason: 'heavier' }
  }
  return {
    ok: true,
    state: {
      ...s,
      a: isHeadA ? s.a.slice(1) : s.a,
      b: isHeadB ? s.b.slice(1) : s.b,
      out: [...s.out, crate],
      weighed: null,
    },
  }
}

export function manualDone(s: ManualState): boolean {
  return s.a.length === 0 && s.b.length === 0
}
