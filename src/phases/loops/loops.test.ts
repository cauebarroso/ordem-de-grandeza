import { describe, expect, it } from 'vitest'
import { BLOCKS, countBeats, FORMULAS, formulaFor, formulaKey, programLines, traceBeats, type BlockId } from './blocks'
import { LOOPS_LEVELS, type LoopsBuildLevel } from './levels'

function combos(palette: BlockId[][]): BlockId[][] {
  if (palette.length === 1) return palette[0].map((a) => [a])
  return palette[0].flatMap((a) => palette[1].map((b) => [a, b]))
}

describe('Oficina 1 — fórmulas fechadas', () => {
  it('cada fórmula da tabela coincide com a simulação para n = 1…128', () => {
    for (const [key, f] of Object.entries(FORMULAS)) {
      const program = key.split('+') as BlockId[]
      for (let n = 1; n <= 128; n++) {
        expect(countBeats(program, n), `${key} em n=${n}`).toBe(f.fn(n))
      }
    }
  })

  it('toda combinação oferecida em algum nível tem fórmula', () => {
    for (const level of LOOPS_LEVELS) {
      if (level.kind !== 'loops-build') continue
      for (const program of combos(level.palette)) {
        expect(formulaFor(program), `${level.id}: ${formulaKey(program)}`).toBeDefined()
      }
    }
  })

  it('peças respeitam a profundidade do soquete', () => {
    for (const level of LOOPS_LEVELS) {
      if (level.kind !== 'loops-build') continue
      level.palette.forEach((slot, depth) => {
        for (const id of slot) expect(BLOCKS[id].depth).toBe(depth)
      })
    }
  })
})

describe('Oficina 1 — níveis de montagem', () => {
  const builds = LOOPS_LEVELS.filter((l): l is LoopsBuildLevel => l.kind === 'loops-build')

  it('todo nível tem pelo menos uma solução e nem toda combinação é solução', () => {
    for (const level of builds) {
      const all = combos(level.palette)
      const solutions = all.filter((p) => level.testNs.every((n) => countBeats(p, n) === level.target.fn(n)))
      expect(solutions.length, level.id).toBeGreaterThan(0)
      expect(solutions.length, level.id).toBeLessThan(all.length)
      // Solução nos testes ⇒ solução para todo n até 256 (os testes não deixam passar impostores)
      for (const p of solutions) {
        for (let n = 1; n <= 256; n++) expect(countBeats(p, n), `${level.id} ${formulaKey(p)} n=${n}`).toBe(level.target.fn(n))
      }
    }
  })

  it('respostas documentadas', () => {
    const sol = (id: string, p: BlockId[]) => {
      const level = builds.find((l) => l.id === id)!
      return level.testNs.every((n) => countBeats(p, n) === level.target.fn(n))
    }
    expect(sol('1-1', ['I_1_N'])).toBe(true)
    expect(sol('1-2', ['I_1_N', 'J_1_N'])).toBe(true)
    expect(sol('1-3', ['I_1_N', 'J_I1_N'])).toBe(true)
    expect(sol('1-3', ['I_1_N1', 'J_1_I'])).toBe(true)
    expect(sol('1-3', ['I_1_N', 'J_I_N'])).toBe(false) // n(n+1)/2: erro por um
    expect(sol('1-5', ['I_1_N', 'J_HALF'])).toBe(true)
    expect(sol('1-5', ['I_HALF', 'J_1_N'])).toBe(true)
    expect(sol('1-5', ['I_DOUBLE', 'J_1_N'])).toBe(true)
    expect(sol('1-5', ['I_HALF', 'J_1_I'])).toBe(false) // a cascata é Θ(n)
  })
})

describe('Oficina 1 — previsões', () => {
  it('valores corretos das previsões', () => {
    const answers: Record<string, number[]> = { '1-4': [7, 10], '1-6': [31, 2047] }
    for (const level of LOOPS_LEVELS) {
      if (level.kind !== 'loops-predict') continue
      const got = level.questions.map((q) => countBeats(level.program, q.n))
      expect(got, level.id).toEqual(answers[level.id])
      // Nenhum "erro comum" coincide com a resposta certa
      level.questions.forEach((q, k) => {
        for (const m of q.misconceptions) expect(m.answer).not.toBe(got[k])
      })
    }
  })

  it('a cascata é 2n − 1 para potências de 2', () => {
    for (let m = 0; m <= 12; m++) expect(countBeats(['I_HALF', 'J_1_I'], 2 ** m)).toBe(2 * 2 ** m - 1)
  })
})

describe('Oficina 1 — utilidades de exibição', () => {
  it('rastro da execução tem uma entrada por batida', () => {
    expect(traceBeats(['I_1_N', 'J_1_I'], 4)).toHaveLength(10)
    expect(traceBeats(['I_HALF'], 16).map((s) => s.i)).toEqual([16, 8, 4, 2, 1])
  })
  it('pseudocódigo é indentado e inclui as atualizações', () => {
    const lines = programLines(['I_HALF', 'J_1_I'])
    expect(lines.map((l) => l.text)).toEqual([
      'i ← n',
      'enquanto i ≥ 1 faça',
      'para j ← 1 até i faça',
      'bate()   ▷ 1 operação',
      'i ← ⌊i / 2⌋',
    ])
    expect(lines.map((l) => l.indent)).toEqual([0, 0, 1, 2, 1])
  })
})
