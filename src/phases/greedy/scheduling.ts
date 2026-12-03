/** Seleção de intervalos: a agenda da Grande Máquina. Intervalos semiabertos [início, fim). */

export interface Job {
  id: string
  name: string
  start: number
  end: number
}

export function compatible(a: Job, b: Job): boolean {
  return a.end <= b.start || b.end <= a.start
}

export function conflictsOf(job: Job, pool: readonly Job[]): Job[] {
  return pool.filter((o) => o.id !== job.id && !compatible(job, o))
}

export function isValidSchedule(jobs: readonly Job[]): boolean {
  for (let i = 0; i < jobs.length; i++) for (let k = i + 1; k < jobs.length; k++) if (!compatible(jobs[i], jobs[k])) return false
  return true
}

export type RuleId = 'earliest-start' | 'shortest' | 'fewest-conflicts' | 'earliest-finish'

export const RULES: { id: RuleId; name: string; description: string }[] = [
  { id: 'earliest-start', name: 'Começa mais cedo', description: 'Escolha a tarefa compatível que começa primeiro.' },
  { id: 'shortest', name: 'Menor duração', description: 'Escolha a tarefa compatível mais curta.' },
  { id: 'fewest-conflicts', name: 'Menos conflitos', description: 'Escolha a tarefa compatível que conflita com menos tarefas restantes.' },
  { id: 'earliest-finish', name: 'Termina mais cedo', description: 'Escolha a tarefa compatível que termina primeiro.' },
]

export interface RuleStep {
  job: Job
  /** Tarefas descartadas por conflitarem com a escolhida. */
  discarded: Job[]
  /** Valor do critério (para mostrar ao jogador). */
  criterion: string
}

const byStart = (a: Job, b: Job) => a.start - b.start || a.end - b.end
const dur = (j: Job) => j.end - j.start

/**
 * Executa uma regra gulosa. Empates são quebrados pela tarefa que começa mais cedo
 * (e depois pela que termina mais cedo). Devolve os passos e a seleção final.
 */
export function runRule(rule: RuleId, jobs: readonly Job[]): { chosen: Job[]; steps: RuleStep[] } {
  let pool = [...jobs]
  const chosen: Job[] = []
  const steps: RuleStep[] = []
  while (pool.length > 0) {
    let best: Job
    let criterion: string
    if (rule === 'fewest-conflicts') {
      const scored = pool.map((j) => ({ j, k: conflictsOf(j, pool).length }))
      scored.sort((x, y) => x.k - y.k || byStart(x.j, y.j))
      best = scored[0].j
      criterion = `${scored[0].k} conflito${scored[0].k === 1 ? '' : 's'}`
    } else {
      const sorted = [...pool].sort((a, b) => {
        if (rule === 'earliest-start') return byStart(a, b)
        if (rule === 'shortest') return dur(a) - dur(b) || byStart(a, b)
        return a.end - b.end || byStart(a, b)
      })
      best = sorted[0]
      criterion =
        rule === 'earliest-start'
          ? `começa às ${best.start}h`
          : rule === 'shortest'
            ? `dura ${dur(best)}h`
            : `termina às ${best.end}h`
    }
    const discarded = conflictsOf(best, pool)
    chosen.push(best)
    steps.push({ job: best, discarded, criterion })
    const gone = new Set([best.id, ...discarded.map((d) => d.id)])
    pool = pool.filter((j) => !gone.has(j.id))
  }
  return { chosen, steps }
}

/** Ótimo por força bruta (para validar nos testes e para instâncias pequenas). */
export function bruteForceOptimum(jobs: readonly Job[]): number {
  let best = 0
  const n = jobs.length
  for (let mask = 0; mask < 1 << n; mask++) {
    const sel = jobs.filter((_, i) => (mask >> i) & 1)
    if (sel.length > best && isValidSchedule(sel)) best = sel.length
  }
  return best
}

/** Ótimo pelo guloso "termina mais cedo" (comprovadamente ótimo). */
export function optimumSchedule(jobs: readonly Job[]): Job[] {
  return runRule('earliest-finish', jobs).chosen
}
