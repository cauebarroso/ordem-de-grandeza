import type { LevelBase } from '../../game/types'
import { floorLog2 } from '../../lib/math'
import type { BlockId } from './blocks'

export interface LoopsBuildLevel extends LevelBase {
  kind: 'loops-build'
  /** Peças disponíveis para cada soquete (0 = externo, 1 = interno). */
  palette: BlockId[][]
  target: { text: string; theta: string; fn: (n: number) => number }
  /** Valores de n em que a máquina é testada. */
  testNs: number[]
  /** n usado na animação. */
  demoN: number
  /** Explicação mostrada no relatório de sucesso. */
  explanation: string
}

export interface PredictMisconception {
  answer: number
  message: string
}

export interface LoopsPredictLevel extends LevelBase {
  kind: 'loops-predict'
  program: BlockId[]
  questions: { n: number; misconceptions: PredictMisconception[] }[]
  explanation: string
  thetaLabel: string
}

const BUILD_RULES = [
  'Clique em um soquete vazio e escolha uma peça (cabeçalho de laço).',
  'O corpo da máquina executa bate() — 1 operação.',
  'Ligar a máquina a testa em vários valores de n. Ela precisa bater exatamente o pedido em todos.',
]
const BUILD_GEARS = '3 engrenagens se acertar na 1ª ligação; 2 na 2ª; 1 depois disso.'
const PREDICT_RULES = [
  'Leia o pseudocódigo e preveja quantas batidas a máquina dará.',
  'Ao ligar, a máquina mostra a contagem real: compare com a sua previsão.',
  'São duas previsões; use a primeira para aprender a regra.',
]
const PREDICT_GEARS = '3 engrenagens com as duas previsões certas; 2 com uma; 1 se errar ambas.'

export const LOOPS_LEVELS: (LoopsBuildLevel | LoopsPredictLevel)[] = [
  {
    kind: 'loops-build',
    id: '1-1',
    title: 'Uma batida por peça',
    brief:
      'Boas-vindas à oficina, aprendiz. Toda máquina aqui tem um corpo que bate uma vez por operação. Um tecelão quer uma máquina que bata exatamente uma vez para cada uma das n peças de tecido.',
    objective: 'Monte uma máquina que bata exatamente n vezes.',
    rules: BUILD_RULES,
    gearRule: BUILD_GEARS,
    hints: [
      'Uma única volta completa do laço deve visitar cada peça uma vez: de 1 até n.',
      'Cuidado com "n − 1" (falta uma) e "2n" (o dobro).',
    ],
    palette: [['I_1_N1', 'I_HALF', 'I_1_N', 'I_1_2N']],
    target: { text: 'n', theta: 'Θ(n)', fn: (n) => n },
    testNs: [1, 2, 3, 4, 5, 8, 16],
    demoN: 6,
    explanation:
      'Um laço "para i ← 1 até n" executa seu corpo n vezes. Esse é o custo linear: dobrar n dobra o trabalho. T(n) = n ∈ Θ(n).',
  },
  {
    kind: 'loops-build',
    id: '1-2',
    title: 'Todos com todos',
    brief:
      'O torneio de xadrez da guilda quer registrar cada par ordenado de jogadores (i, j), inclusive cada um contra si mesmo no treino. Para n jogadores, a máquina deve bater n² vezes.',
    objective: 'Monte uma máquina que bata exatamente n² vezes.',
    rules: BUILD_RULES,
    gearRule: BUILD_GEARS,
    hints: [
      'Laços aninhados multiplicam: para cada valor de i, o laço interno roda inteiro.',
      'Se o laço interno sempre roda n vezes e o externo n vezes, quantas batidas há?',
    ],
    palette: [
      ['I_HALF', 'I_1_N', 'I_1_2N'],
      ['J_1_I', 'J_HALF', 'J_1_N'],
    ],
    target: { text: 'n²', theta: 'Θ(n²)', fn: (n) => n * n },
    testNs: [1, 2, 3, 4, 5, 8, 16],
    demoN: 4,
    explanation:
      'Para cada uma das n voltas de i, o laço de j dá n voltas: n + n + … + n (n parcelas) = n². Laços aninhados independentes multiplicam suas contagens. T(n) = n² ∈ Θ(n²).',
  },
  {
    kind: 'loops-build',
    id: '1-3',
    title: 'Cada par, uma vez',
    brief:
      'Agora a guilda quer cada partida disputada uma única vez: o par {Ana, Bia} é o mesmo que {Bia, Ana}, e ninguém joga contra si. Para n jogadores, são n(n−1)/2 partidas.',
    objective: 'Monte uma máquina que bata exatamente n(n − 1)/2 vezes.',
    rules: BUILD_RULES,
    gearRule: BUILD_GEARS,
    hints: [
      'O laço interno deve depender de i, para não repetir pares.',
      'Se j começa logo depois de i, cada par (i, j) com i < j aparece uma vez. Verifique se o laço externo precisa ir até n ou até n − 1.',
    ],
    palette: [
      ['I_1_N', 'I_1_N1'],
      ['J_1_N', 'J_I_N', 'J_1_I', 'J_I1_N'],
    ],
    target: { text: 'n(n − 1)/2', theta: 'Θ(n²)', fn: (n) => (n * (n - 1)) / 2 },
    testNs: [1, 2, 3, 4, 5, 8, 16],
    demoN: 5,
    explanation:
      'Com j de i+1 até n, a volta i contribui n − i batidas: somando para i de 1 até n: (n−1) + (n−2) + … + 1 + 0 = n(n−1)/2. Metade de n², mas a classe continua Θ(n²): a constante 1/2 não muda a ordem de crescimento. Note como peças quase iguais (j de i até n) dão n(n+1)/2 — o "erro por um" muda a contagem exata, mas não a classe.',
  },
  {
    kind: 'loops-predict',
    id: '1-4',
    title: 'Pela metade',
    brief:
      'Um relojoeiro trouxe uma máquina estranha: a cada volta, ela divide o contador por dois (arredondando para baixo) e para quando ele chega a zero. Antes de ligá-la, a Mestra quer sua previsão.',
    objective: 'Preveja quantas batidas a máquina dará para n = 64 e para n = 1000.',
    rules: PREDICT_RULES,
    gearRule: PREDICT_GEARS,
    hints: [
      'Escreva os valores de i: 64, 32, 16, … Conte quantos são até chegar a 1 (inclusive).',
      'Para n = 1000: 1000, 500, 250, 125, 62, 31, … — a quantidade é ⌊log₂ n⌋ + 1.',
    ],
    program: ['I_HALF'],
    questions: [
      {
        n: 64,
        misconceptions: [
          { answer: 6, message: 'Quase! log₂ 64 = 6, mas o laço também roda com i = 1 antes de i virar 0: são ⌊log₂ n⌋ + 1 voltas.' },
          { answer: 64, message: 'Esse seria um laço que diminui i de 1 em 1. Aqui i é dividido por 2 a cada volta.' },
          { answer: 32, message: 'O laço não para depois de uma divisão: ele continua dividindo até i chegar a 0.' },
        ],
      },
      {
        n: 1000,
        misconceptions: [
          { answer: 9, message: '⌊log₂ 1000⌋ = 9 (pois 2⁹ = 512 ≤ 1000 < 1024), mas falta a volta com i = 1: são 10.' },
          { answer: 500, message: 'Metade de n seria um laço que anda de 2 em 2. Dividir por 2 é muito mais rápido.' },
          { answer: 1000, message: 'Esse seria um laço que diminui i de 1 em 1.' },
        ],
      },
    ],
    thetaLabel: 'Θ(log n)',
    explanation:
      'Depois de k voltas, i = ⌊n / 2^k⌋. O laço para quando i < 1, ou seja, depois de ⌊log₂ n⌋ + 1 voltas. De 64 para 1000 (≈ 16 vezes maior), a máquina deu só 3 batidas a mais: crescimento logarítmico. T(n) = ⌊log₂ n⌋ + 1 ∈ Θ(log n).',
  },
  {
    kind: 'loops-build',
    id: '1-5',
    title: 'Linha de montagem',
    brief:
      'A fábrica de engrenagens processa n peças, e cada peça passa por uma prensa que trabalha "pela metade", como a máquina do relojoeiro. Para n peças, a máquina deve bater n·(⌊log₂ n⌋ + 1) vezes.',
    objective: 'Monte uma máquina que bata exatamente n·(⌊log₂ n⌋ + 1) vezes.',
    rules: BUILD_RULES,
    gearRule: BUILD_GEARS,
    hints: [
      'Você precisa de um laço que dê n voltas e outro que dê ⌊log₂ n⌋ + 1 voltas, independentes.',
      'A ordem de aninhamento importa? Teste: o produto n · (⌊log₂ n⌋ + 1) é o mesmo nos dois sentidos.',
    ],
    palette: [
      ['I_HALF', 'I_1_N', 'I_DOUBLE'],
      ['J_1_I', 'J_1_N', 'J_HALF'],
    ],
    target: { text: 'n·(⌊log₂ n⌋ + 1)', theta: 'Θ(n log n)', fn: (n) => n * (floorLog2(n) + 1) },
    testNs: [1, 2, 3, 4, 5, 8, 16, 33],
    demoN: 4,
    explanation:
      'Um laço linear com um laço logarítmico independente dentro (ou fora) dá n·(⌊log₂ n⌋ + 1) batidas: Θ(n log n). É a forma de custo do merge sort, que aparece na Oficina 4. Repare que "j de 1 até i" com i dividindo por 2 daria outra coisa — veja a próxima encomenda.',
  },
  {
    kind: 'loops-predict',
    id: '1-6',
    title: 'A cascata',
    brief:
      'O Duende do Pior Caso deixou um desafio na bancada: dois laços aninhados. "Dois laços, n² batidas!", ele grita. Será? Desconfie de regras de bolso: conte.',
    objective: 'Preveja quantas batidas a cascata dará para n = 16 e para n = 1024.',
    rules: PREDICT_RULES,
    gearRule: PREDICT_GEARS,
    hints: [
      'O laço interno vai de 1 até i, e i assume os valores 16, 8, 4, 2, 1. Some as voltas internas.',
      '16 + 8 + 4 + 2 + 1 = ? A soma n + n/2 + n/4 + … nunca passa de 2n.',
    ],
    program: ['I_HALF', 'J_1_I'],
    questions: [
      {
        n: 16,
        misconceptions: [
          { answer: 256, message: 'n² = 256 seria verdade se o laço interno sempre fosse até n. Aqui ele vai só até i, e i cai pela metade.' },
          { answer: 80, message: '16 · 5 = 80 supõe que cada uma das 5 voltas externas faz 16 internas. Mas a volta com i = 8 faz só 8, a com i = 4 só 4…' },
          { answer: 32, message: 'Quase: 16 + 8 + 4 + 2 + 1 = 31. Para n potência de 2, a soma é 2n − 1.' },
          { answer: 16, message: 'Essa é só a primeira volta externa (i = 16). Faltam as voltas com i = 8, 4, 2 e 1.' },
        ],
      },
      {
        n: 1024,
        misconceptions: [
          { answer: 1048576, message: 'Isso é n² — o Duende venceu esta! O laço interno vai até i, não até n.' },
          { answer: 11264, message: 'Isso é n·(log₂ n + 1). Mas as voltas internas encolhem: 1024 + 512 + 256 + …' },
          { answer: 2048, message: 'Quase: a soma 1024 + 512 + … + 1 = 2047 = 2n − 1.' },
        ],
      },
    ],
    thetaLabel: 'Θ(n)',
    explanation:
      'A soma é uma série geométrica: n + n/2 + n/4 + … + 1 = 2n − 1 (para n potência de 2; em geral, ⌊n⌋ + ⌊n/2⌋ + … = 2n − nº de bits 1 de n). Mesmo com dois laços aninhados, o custo é Θ(n)! Lição: contar laços aninhados não basta; é preciso somar quantas vezes o corpo executa.',
  },
]
