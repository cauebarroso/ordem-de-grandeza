import type { LevelBase } from '../../game/types'

export interface DrawerSearchLevel extends LevelBase {
  kind: 'drawer-search'
  mode: 'unsorted' | 'sorted'
  n: number
  budget: number
  /** Ótimo no pior caso contra o Duende. */
  optimal: number
  /** Pede a previsão do pior caso antes de começar. */
  predict: boolean
  seed: number
}

export interface CoinLevel extends LevelBase {
  kind: 'coin'
  n: number
  budget: number
  optimal: number
}

export const SEARCH_LEVELS: (DrawerSearchLevel | CoinLevel)[] = [
  {
    kind: 'drawer-search',
    id: '3-1',
    title: 'Gavetas bagunçadas',
    brief:
      'O arquivo da Ordem tem 12 gavetas, cada uma com uma ficha numerada — sem ordem nenhuma. Cuidado: o Duende do Pior Caso mora aqui. Ele nunca mente, mas, enquanto houver escolha, coloca a ficha onde você ainda não olhou.',
    objective: 'Encontre a ficha pedida abrindo gavetas (cada abertura é 1 comparação).',
    rules: [
      'Abrir uma gaveta custa 1 comparação e revela a ficha dentro dela.',
      'As fichas não estão em ordem: o número de uma gaveta não diz nada sobre as outras.',
      'Antes de começar, preveja quantas aberturas serão necessárias no pior caso.',
    ],
    gearRule: '3 engrenagens se a previsão do pior caso estiver certa; 2 caso contrário.',
    hints: [
      'Sem ordem, abrir uma gaveta só descarta aquela gaveta.',
      'Contra um adversário que sempre escolhe o pior, quantas gavetas sobram para ele esconder a ficha depois de k aberturas?',
    ],
    mode: 'unsorted',
    n: 12,
    budget: 12,
    optimal: 12,
    predict: true,
    seed: 3101,
  },
  {
    kind: 'drawer-search',
    id: '3-2',
    title: 'Gavetas em ordem',
    brief:
      'A Mestra organizou o arquivo: agora as 31 gavetas estão em ordem crescente de ficha. Cada gaveta aberta diz se a ficha procurada está à esquerda ou à direita dela. O Duende continua aqui, escolhendo sempre o lado maior.',
    objective: 'Encontre a ficha em 31 gavetas ordenadas com no máximo 8 aberturas.',
    rules: [
      'Abrir uma gaveta custa 1 comparação.',
      'Se a ficha aberta for menor que a procurada, a procurada está à direita; se for maior, à esquerda.',
      'Gavetas já descartadas ficam escuras. Abrir uma delas desperdiça uma comparação.',
      'Orçamento: 8 aberturas. Se acabar, a lamparina apaga e é preciso recomeçar.',
    ],
    gearRule: '3 engrenagens com 5 aberturas (o ótimo garantido); 2 com 6; 1 com 7 ou 8.',
    hints: [
      'O Duende sempre deixa você com a maior parte. Como abrir uma gaveta de modo que a maior parte seja a menor possível?',
      'Abra a gaveta do meio do intervalo possível: com 31 gavetas, a 16ª. Sobram 15 de cada lado.',
    ],
    mode: 'sorted',
    n: 31,
    budget: 8,
    optimal: 5,
    predict: false,
    seed: 3202,
  },
  {
    kind: 'drawer-search',
    id: '3-3',
    title: 'O grande arquivo',
    brief:
      'O arquivo central tem 127 gavetas ordenadas. Varrer uma a uma seria impensável. Mostre que a ordem dos dados vale ouro: encontre a ficha com pouquíssimas aberturas.',
    objective: 'Encontre a ficha em 127 gavetas ordenadas com no máximo 9 aberturas.',
    rules: [
      'Mesmas regras: cada abertura custa 1 comparação e revela de que lado está a ficha.',
      'Você também pode digitar o número da gaveta e abri-la.',
      'Orçamento: 9 aberturas.',
    ],
    gearRule: '3 engrenagens com 7 aberturas (o ótimo garantido); 2 com 8; 1 com 9.',
    hints: [
      'O intervalo possível sempre tem 2ᵏ − 1 gavetas se você abrir o meio exato: 127 → 63 → 31 → 15 → 7 → 3 → 1.',
      'Meio do intervalo [a, b] é a gaveta ⌊(a + b)/2⌋. Comece pela 64.',
    ],
    mode: 'sorted',
    n: 127,
    budget: 9,
    optimal: 7,
    predict: false,
    seed: 3303,
  },
  {
    kind: 'coin',
    id: '3-4',
    title: 'A moeda falsa',
    brief:
      'Um falsário misturou uma moeda mais leve entre 27 moedas idênticas. A balança de dois pratos tem três respostas: pende para um lado, para o outro, ou equilibra. O Duende escolhe, entre os resultados possíveis, o que deixa mais moedas suspeitas.',
    objective: 'Descubra a moeda falsa entre 27 com no máximo 5 pesagens.',
    rules: [
      'Clique numa moeda para mudá-la de lugar: mesa → prato esquerdo → prato direito → mesa.',
      'Os dois pratos precisam ter o mesmo número de moedas. Cada pesagem custa 1.',
      'Moedas comprovadamente verdadeiras ficam marcadas e podem ser usadas como peso.',
      'Quando tiver certeza, acuse a moeda falsa. Acusar sem certeza é derrota.',
    ],
    gearRule: '3 engrenagens com 3 pesagens (o ótimo); 2 com 4; 1 com 5.',
    hints: [
      'Cada pesagem tem TRÊS resultados. Para aproveitar todos, divida as suspeitas em três grupos.',
      '27 = 9 + 9 + 9: pese 9 contra 9 e deixe 9 na mesa. Depois 3 × 3 × 3, depois 1 × 1 × 1.',
    ],
    n: 27,
    budget: 5,
    optimal: 3,
  },
]
