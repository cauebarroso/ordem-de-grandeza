import type { LevelBase } from '../../game/types'

export interface ManualMergeLevel extends LevelBase {
  kind: 'manual-merge'
  sizeA: number
  sizeB: number
  seed: number
}

export interface MergePlanLevel extends LevelBase {
  kind: 'merge-plan'
  sizes: number[]
  budget: number
  optimal: number
  seed: number
  /** Texto curto sobre a estratégia ótima para o relatório. */
  explanation: string
}

export const SORTING_LEVELS: (ManualMergeLevel | MergePlanLevel)[] = [
  {
    kind: 'manual-merge',
    id: '4-1',
    title: 'Fusão à mão',
    brief:
      'No mercado, ninguém sabe o peso das caixas: só a balança diz qual de duas é mais leve. Duas pilhas já chegaram ordenadas (a mais leve no topo). Junte-as numa única fila ordenada — o coração do merge sort.',
    objective: 'Funda as pilhas A e B (4 caixas cada) numa fila ordenada, da mais leve para a mais pesada.',
    rules: [
      'Antes de começar, preveja quantas pesagens serão necessárias no pior caso.',
      '"Pesar as cabeças" compara a caixa do topo de cada pilha (1 pesagem).',
      'Depois de pesar, mova para a saída a caixa mais leve. Mover a errada, ou sem pesar, é um erro.',
      'Quando uma pilha esvaziar, o resto da outra já está em ordem: mova sem pesar.',
    ],
    gearRule: '3 engrenagens com previsão certa e nenhum erro; 2 com uma das duas falhas; 1 caso contrário.',
    hints: [
      'A caixa mais leve de todas só pode estar no topo de uma das pilhas. Por isso basta comparar as cabeças.',
      'Cada pesagem coloca uma caixa na saída. No pior caso, a última caixa sai sem pesagem: 4 + 4 − 1.',
    ],
    sizeA: 4,
    sizeB: 4,
    seed: 4101,
  },
  {
    kind: 'merge-plan',
    id: '4-2',
    title: 'Oito caixas',
    brief:
      'Um comerciante trouxe 8 caixas soltas. Cada caixa sozinha é uma pilha ordenada. Você só precisa escolher QUAIS pilhas fundir — a balança faz o resto. Mas o Duende garante que cada fusão de a com b custe a + b − 1 pesagens.',
    objective: 'Junte as 8 caixas numa única pilha ordenada usando no máximo 20 pesagens.',
    rules: [
      'Selecione duas pilhas e clique em "Fundir". O custo aparece antes de confirmar: a + b − 1.',
      'A fusão é executada na balança (o Duende escolhe o pior caso).',
      'Orçamento: 20 pesagens. Estourou, a balança quebra.',
    ],
    gearRule: '3 engrenagens com 17 pesagens; 2 com 18 ou 19; 1 com 20.',
    hints: [
      'Crescer uma única pilha (1+1, depois 2+1, 3+1…) é a ordenação por inserção: custa 1 + 2 + … + 7.',
      'Funda em pares do mesmo tamanho: quatro fusões 1+1, duas 2+2, uma 4+4. É o merge sort.',
    ],
    sizes: [1, 1, 1, 1, 1, 1, 1, 1],
    budget: 20,
    optimal: 17,
    seed: 4202,
    explanation:
      'Fundir em pares equilibrados forma uma árvore de altura log₂ 8 = 3. Cada nível de fusões custa no máximo n pesagens: 4·1 + 2·3 + 1·7 = 17 = n·log₂ n − n + 1. É o merge sort: T(n) = 2T(n/2) + n − 1 ∈ Θ(n log n). Já crescer uma única pilha custa 1 + 2 + … + 7 = 28 = n(n−1)/2 ∈ Θ(n²) — a ordenação por inserção.',
  },
  {
    kind: 'merge-plan',
    id: '4-3',
    title: 'Pilhas desiguais',
    brief:
      'Cinco carroças chegaram, cada uma com uma pilha já ordenada, de tamanhos diferentes: 8, 2, 5, 3 e 7 caixas. A ordem das fusões muda o custo total. Planeje bem.',
    objective: 'Junte as 5 pilhas numa única pilha ordenada usando no máximo 54 pesagens.',
    rules: [
      'Mesmas regras: cada fusão de a com b custa a + b − 1 pesagens.',
      'Orçamento: 54 pesagens.',
    ],
    gearRule: '3 engrenagens com 51 pesagens (o ótimo); 2 com até 53; 1 com até 54.',
    hints: [
      'Uma caixa paga pesagens em toda fusão de que participa. Caixas de pilhas grandes deveriam participar de poucas fusões.',
      'Regra gulosa: funda sempre as duas MENORES pilhas disponíveis (2+3, depois 5+5, …).',
    ],
    sizes: [8, 2, 5, 3, 7],
    budget: 54,
    optimal: 51,
    seed: 4303,
    explanation:
      'O custo total é Σ(a + b − 1). Como sempre há 4 fusões, minimizar o custo é minimizar Σ(a + b): cada caixa paga uma vez por fusão de que participa. Fundir sempre as duas menores pilhas (2+3 → 5; 5+5 → 10; 7+8 → 15; 10+15 → 25) dá 4 + 9 + 14 + 24 = 51, o mínimo. É o padrão ótimo de fusão, resolvido pelo mesmo guloso do código de Huffman. Da esquerda para a direita custaria 64.',
  },
]
