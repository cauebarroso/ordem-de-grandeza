/**
 * Peças da Oficina dos Laços: cabeçalhos de laço em pseudocódigo
 * e a simulação que conta quantas vezes o corpo ("batida") executa.
 */
import { floorLog2, popcount } from '../../lib/math'

export type BlockId =
  | 'I_1_N'
  | 'I_1_N1'
  | 'I_1_2N'
  | 'I_HALF'
  | 'I_DOUBLE'
  | 'J_1_N'
  | 'J_1_I'
  | 'J_I_N'
  | 'J_I1_N'
  | 'J_HALF'

export interface LoopBlock {
  id: BlockId
  /** 0 = laço externo (variável i); 1 = laço interno (variável j). */
  depth: 0 | 1
  variable: 'i' | 'j'
  /** Linhas de cabeçalho em pseudocódigo. */
  lines: string[]
  /** Linha final dentro do laço (atualização do contador), se houver. */
  footer?: string
  /** Quantas iterações, em texto. */
  iterations: string
  /** Valores que a variável assume, dado n e o valor da variável externa. */
  values: (n: number, outer: number) => number[]
}

const range = (a: number, b: number): number[] => {
  const out: number[] = []
  for (let x = a; x <= b; x++) out.push(x)
  return out
}

const halving = (start: number): number[] => {
  const out: number[] = []
  for (let x = start; x >= 1; x = Math.floor(x / 2)) out.push(x)
  return out
}

const doubling = (limit: number): number[] => {
  const out: number[] = []
  for (let x = 1; x <= limit; x *= 2) out.push(x)
  return out
}

export const BLOCKS: Record<BlockId, LoopBlock> = {
  I_1_N: {
    id: 'I_1_N',
    depth: 0,
    variable: 'i',
    lines: ['para i ← 1 até n faça'],
    iterations: 'n',
    values: (n) => range(1, n),
  },
  I_1_N1: {
    id: 'I_1_N1',
    depth: 0,
    variable: 'i',
    lines: ['para i ← 1 até n − 1 faça'],
    iterations: 'n − 1',
    values: (n) => range(1, n - 1),
  },
  I_1_2N: {
    id: 'I_1_2N',
    depth: 0,
    variable: 'i',
    lines: ['para i ← 1 até 2n faça'],
    iterations: '2n',
    values: (n) => range(1, 2 * n),
  },
  I_HALF: {
    id: 'I_HALF',
    depth: 0,
    variable: 'i',
    lines: ['i ← n', 'enquanto i ≥ 1 faça'],
    footer: 'i ← ⌊i / 2⌋',
    iterations: '⌊log₂ n⌋ + 1',
    values: (n) => halving(n),
  },
  I_DOUBLE: {
    id: 'I_DOUBLE',
    depth: 0,
    variable: 'i',
    lines: ['i ← 1', 'enquanto i ≤ n faça'],
    footer: 'i ← 2 · i',
    iterations: '⌊log₂ n⌋ + 1',
    values: (n) => doubling(n),
  },
  J_1_N: {
    id: 'J_1_N',
    depth: 1,
    variable: 'j',
    lines: ['para j ← 1 até n faça'],
    iterations: 'n',
    values: (n) => range(1, n),
  },
  J_1_I: {
    id: 'J_1_I',
    depth: 1,
    variable: 'j',
    lines: ['para j ← 1 até i faça'],
    iterations: 'i',
    values: (_n, i) => range(1, i),
  },
  J_I_N: {
    id: 'J_I_N',
    depth: 1,
    variable: 'j',
    lines: ['para j ← i até n faça'],
    iterations: 'n − i + 1',
    values: (n, i) => range(i, n),
  },
  J_I1_N: {
    id: 'J_I1_N',
    depth: 1,
    variable: 'j',
    lines: ['para j ← i + 1 até n faça'],
    iterations: 'n − i',
    values: (n, i) => range(i + 1, n),
  },
  J_HALF: {
    id: 'J_HALF',
    depth: 1,
    variable: 'j',
    lines: ['j ← n', 'enquanto j ≥ 1 faça'],
    footer: 'j ← ⌊j / 2⌋',
    iterations: '⌊log₂ n⌋ + 1',
    values: (n) => halving(n),
  },
}

/** Conta quantas vezes o corpo executa (simulação direta). */
export function countBeats(program: readonly BlockId[], n: number): number {
  if (program.length === 0) return 1
  const [outer, inner] = program
  const outerVals = BLOCKS[outer].values(n, 0)
  if (!inner) return outerVals.length
  let total = 0
  for (const i of outerVals) total += BLOCKS[inner].values(n, i).length
  return total
}

/** Um passo da execução, para animar a máquina: valores das variáveis a cada batida. */
export interface BeatStep {
  i: number
  j?: number
  beat: number
}

export function traceBeats(program: readonly BlockId[], n: number, limit = 5000): BeatStep[] {
  const steps: BeatStep[] = []
  const [outer, inner] = program
  if (!outer) return steps
  let beat = 0
  for (const i of BLOCKS[outer].values(n, 0)) {
    if (!inner) {
      steps.push({ i, beat: ++beat })
    } else {
      for (const j of BLOCKS[inner].values(n, i)) {
        steps.push({ i, j, beat: ++beat })
        if (steps.length >= limit) return steps
      }
    }
    if (steps.length >= limit) return steps
  }
  return steps
}

export interface Formula {
  text: string
  theta: string
  fn: (n: number) => number
}

const L = (n: number) => floorLog2(n) + 1

/** Fórmulas fechadas para cada combinação de peças (verificadas contra a simulação nos testes). */
export const FORMULAS: Record<string, Formula> = {
  I_1_N: { text: 'n', theta: 'Θ(n)', fn: (n) => n },
  I_1_N1: { text: 'n − 1', theta: 'Θ(n)', fn: (n) => n - 1 },
  I_1_2N: { text: '2n', theta: 'Θ(n)', fn: (n) => 2 * n },
  I_HALF: { text: '⌊log₂ n⌋ + 1', theta: 'Θ(log n)', fn: L },
  I_DOUBLE: { text: '⌊log₂ n⌋ + 1', theta: 'Θ(log n)', fn: L },
  'I_1_N+J_1_N': { text: 'n²', theta: 'Θ(n²)', fn: (n) => n * n },
  'I_1_N+J_1_I': { text: 'n(n + 1)/2', theta: 'Θ(n²)', fn: (n) => (n * (n + 1)) / 2 },
  'I_1_N+J_I_N': { text: 'n(n + 1)/2', theta: 'Θ(n²)', fn: (n) => (n * (n + 1)) / 2 },
  'I_1_N+J_I1_N': { text: 'n(n − 1)/2', theta: 'Θ(n²)', fn: (n) => (n * (n - 1)) / 2 },
  'I_1_N+J_HALF': { text: 'n·(⌊log₂ n⌋ + 1)', theta: 'Θ(n log n)', fn: (n) => n * L(n) },
  'I_1_N1+J_1_N': { text: 'n(n − 1)', theta: 'Θ(n²)', fn: (n) => n * (n - 1) },
  'I_1_N1+J_1_I': { text: 'n(n − 1)/2', theta: 'Θ(n²)', fn: (n) => (n * (n - 1)) / 2 },
  'I_1_N1+J_I_N': { text: 'n(n + 1)/2 − 1', theta: 'Θ(n²)', fn: (n) => (n * (n + 1)) / 2 - 1 },
  'I_1_N1+J_I1_N': { text: 'n(n − 1)/2', theta: 'Θ(n²)', fn: (n) => (n * (n - 1)) / 2 },
  'I_1_2N+J_1_N': { text: '2n²', theta: 'Θ(n²)', fn: (n) => 2 * n * n },
  'I_1_2N+J_1_I': { text: 'n(2n + 1)', theta: 'Θ(n²)', fn: (n) => n * (2 * n + 1) },
  'I_1_2N+J_HALF': { text: '2n·(⌊log₂ n⌋ + 1)', theta: 'Θ(n log n)', fn: (n) => 2 * n * L(n) },
  'I_HALF+J_1_N': { text: 'n·(⌊log₂ n⌋ + 1)', theta: 'Θ(n log n)', fn: (n) => n * L(n) },
  'I_HALF+J_1_I': {
    text: '2n − (nº de bits 1 de n)  (= 2n − 1 se n é potência de 2)',
    theta: 'Θ(n)',
    fn: (n) => 2 * n - popcount(n),
  },
  'I_HALF+J_HALF': { text: '(⌊log₂ n⌋ + 1)²', theta: 'Θ(log² n)', fn: (n) => L(n) ** 2 },
  'I_DOUBLE+J_1_N': { text: 'n·(⌊log₂ n⌋ + 1)', theta: 'Θ(n log n)', fn: (n) => n * L(n) },
  'I_DOUBLE+J_1_I': {
    text: '2^(⌊log₂ n⌋ + 1) − 1',
    theta: 'Θ(n)',
    fn: (n) => 2 ** L(n) - 1,
  },
  'I_DOUBLE+J_HALF': { text: '(⌊log₂ n⌋ + 1)²', theta: 'Θ(log² n)', fn: (n) => L(n) ** 2 },
}

export function formulaKey(program: readonly BlockId[]): string {
  return program.join('+')
}

export function formulaFor(program: readonly BlockId[]): Formula | undefined {
  return FORMULAS[formulaKey(program)]
}

/** Pseudocódigo completo de um programa, com indentação. */
export function programLines(program: readonly BlockId[], body = 'bate()   ▷ 1 operação'): { text: string; indent: number }[] {
  const out: { text: string; indent: number }[] = []
  program.forEach((id, depth) => {
    for (const line of BLOCKS[id].lines) out.push({ text: line, indent: depth })
  })
  out.push({ text: body, indent: program.length })
  for (let depth = program.length - 1; depth >= 0; depth--) {
    const footer = BLOCKS[program[depth]].footer
    if (footer) out.push({ text: footer, indent: depth + 1 })
  }
  return out
}
