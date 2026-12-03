import type { AsymptoticLevel } from '../phases/asymptotic/levels'
import { ASYMPTOTIC_LEVELS } from '../phases/asymptotic/levels'
import type { CoinChangeLevel, RuleLevel, ScheduleLevel } from '../phases/greedy/levels'
import { GREEDY_LEVELS } from '../phases/greedy/levels'
import type { LoopsBuildLevel, LoopsPredictLevel } from '../phases/loops/levels'
import { LOOPS_LEVELS } from '../phases/loops/levels'
import type { CertificateLevel, VaultLevel } from '../phases/np/levels'
import { NP_LEVELS } from '../phases/np/levels'
import type { CoinLevel, DrawerSearchLevel } from '../phases/search/levels'
import { SEARCH_LEVELS } from '../phases/search/levels'
import type { ManualMergeLevel, MergePlanLevel } from '../phases/sorting/levels'
import { SORTING_LEVELS } from '../phases/sorting/levels'

export type LevelDef =
  | LoopsBuildLevel
  | LoopsPredictLevel
  | AsymptoticLevel
  | DrawerSearchLevel
  | CoinLevel
  | ManualMergeLevel
  | MergePlanLevel
  | CoinChangeLevel
  | ScheduleLevel
  | RuleLevel
  | VaultLevel
  | CertificateLevel

export type PhaseIcon = 'loops' | 'court' | 'drawers' | 'scale' | 'coins' | 'vault'

export interface PhaseDef {
  id: string
  index: number
  title: string
  topic: string
  icon: PhaseIcon
  /** Fala da Mestra ao abrir a oficina. */
  intro: string
  /** Conceitos-chave (aparecem no mapa e no diploma). */
  concepts: string[]
  /** Ideia central aprendida (diploma). */
  takeaway: string
  levels: LevelDef[]
}

export const PHASES: PhaseDef[] = [
  {
    id: 'lacos',
    index: 1,
    title: 'Engrenagens dos Laços',
    topic: 'Contagem de operações',
    icon: 'loops',
    intro:
      'Antes de comparar algoritmos, é preciso medir. Aqui você monta máquinas com laços e conta, batida por batida, quantas operações elas fazem.',
    concepts: ['operação elementar', 'laços aninhados', 'somatórios', 'laços logarítmicos', 'série geométrica'],
    takeaway: 'O custo de um código é a soma de quantas vezes o corpo executa — e laços aninhados nem sempre dão n².',
    levels: LOOPS_LEVELS,
  },
  {
    id: 'tribunal',
    index: 2,
    title: 'Tribunal das Ordens',
    topic: 'Notação O, Ω e Θ',
    icon: 'court',
    intro:
      'Contagens exatas são detalhadas demais. O tribunal julga a ORDEM de crescimento — mas só aceita provas com testemunhas (c, n₀).',
    concepts: ['definição formal de O', 'Ω', 'Θ', 'testemunhas (c, n₀)', 'contraexemplos'],
    takeaway: 'f ∈ O(g) exige testemunhas (c, n₀) válidas para TODO n ≥ n₀; Θ exige limites por cima e por baixo.',
    levels: ASYMPTOTIC_LEVELS,
  },
  {
    id: 'arquivo',
    index: 3,
    title: 'Arquivo do Duende',
    topic: 'Busca e pior caso',
    icon: 'drawers',
    intro:
      'O Duende do Pior Caso mora no arquivo. Ele nunca mente: só escolhe, entre as respostas possíveis, a que mais atrasa você. É assim que se mede o pior caso.',
    concepts: ['busca linear', 'busca binária', 'melhor, pior e caso médio', 'argumento de adversário', 'limite inferior'],
    takeaway: 'Dados ordenados permitem Θ(log n) em vez de Θ(n); contra um adversário, ⌈log₂(n+1)⌉ sondagens são necessárias.',
    levels: SEARCH_LEVELS,
  },
  {
    id: 'balanca',
    index: 4,
    title: 'Balança do Mercado',
    topic: 'Ordenação e divisão e conquista',
    icon: 'scale',
    intro:
      'Pesos ocultos, uma balança e pilhas para fundir. A mesma operação — intercalar — custa Θ(n²) ou Θ(n log n) dependendo de COMO você divide o trabalho.',
    concepts: ['intercalação', 'merge sort', 'recorrência T(n) = 2T(n/2) + n − 1', 'inserção', 'padrão ótimo de fusão'],
    takeaway: 'Dividir em partes equilibradas e conquistar dá Θ(n log n); crescer uma pilha só dá Θ(n²).',
    levels: SORTING_LEVELS,
  },
  {
    id: 'guiche',
    index: 5,
    title: 'Guichê e Agenda',
    topic: 'Algoritmos gulosos',
    icon: 'coins',
    intro:
      'Às vezes, a melhor escolha do momento leva à melhor solução final. Às vezes, não. Aqui você descobre quando confiar numa regra gulosa — e como derrubá-la.',
    concepts: ['escolha gulosa', 'solução válida × ótima', 'contraexemplo', 'argumento de troca', 'programação dinâmica'],
    takeaway: 'Uma regra gulosa só é confiável com prova; um único contraexemplo a derruba.',
    levels: GREEDY_LEVELS,
  },
  {
    id: 'cofre',
    index: 6,
    title: 'Cofre da Ordem',
    topic: 'P, NP e NP-completude',
    icon: 'vault',
    intro:
      'O último desafio: cofres de alavancas e lâmpadas. Conferir uma combinação é fácil. Encontrá-la… ninguém sabe fazer depressa em todos os casos.',
    concepts: ['problema de decisão', 'SAT', 'certificado', 'P e NP', 'NP-completude', 'crescimento exponencial'],
    takeaway: 'Verificar um certificado é polinomial; não se conhece algoritmo polinomial para encontrar soluções de problemas NP-completos.',
    levels: NP_LEVELS,
  },
]

export const ALL_LEVELS: LevelDef[] = PHASES.flatMap((p) => p.levels)
export const MAX_GEARS = ALL_LEVELS.length * 3

export function findLevel(id: string): { phase: PhaseDef; level: LevelDef; index: number } | undefined {
  for (const phase of PHASES) {
    const index = phase.levels.findIndex((l) => l.id === id)
    if (index >= 0) return { phase, level: phase.levels[index], index }
  }
  return undefined
}

export function nextLevelId(id: string): string | undefined {
  const k = ALL_LEVELS.findIndex((l) => l.id === id)
  return k >= 0 && k + 1 < ALL_LEVELS.length ? ALL_LEVELS[k + 1].id : undefined
}

export function phaseById(id: string): PhaseDef | undefined {
  return PHASES.find((p) => p.id === id)
}
