import type { LevelBase } from '../../game/types'
import type { Job } from './scheduling'

export interface CoinChangeLevel extends LevelBase {
  kind: 'coin-change'
  coins: number[]
  amounts: number[]
  currency: string
  customers: string[]
}

export interface ScheduleLevel extends LevelBase {
  kind: 'schedule'
  jobs: Job[]
  dayStart: number
  dayEnd: number
}

export interface RuleLevel extends LevelBase {
  kind: 'greedy-rule'
  days: { title: string; jobs: Job[]; dayStart: number; dayEnd: number }[]
}

const j = (id: string, name: string, start: number, end: number): Job => ({ id, name, start, end })

export const GREEDY_LEVELS: (CoinChangeLevel | ScheduleLevel | RuleLevel)[] = [
  {
    kind: 'coin-change',
    id: '5-1',
    title: 'Troco no guichê',
    brief:
      'No guichê da Ordem, o troco sai em moedas de 1, 5, 10, 25, 50 e 100 réis. Os clientes detestam bolsos pesados: dê sempre o troco com o MENOR número de moedas.',
    objective: 'Dê o troco exato a 3 clientes usando o menor número de moedas possível.',
    rules: [
      'Clique nas moedas para colocá-las no balcão; clique numa moeda do balcão para devolvê-la.',
      'Só é possível entregar quando o valor no balcão for exatamente o troco.',
      'Troco certo é VÁLIDO; troco certo com o mínimo de moedas é ÓTIMO.',
    ],
    gearRule: '1 engrenagem por cliente atendido com o número mínimo de moedas.',
    hints: [
      'Comece pela maior moeda que cabe no valor que falta; repita.',
      'Para 68: 50 + 10 + 5 + 1 + 1 + 1.',
    ],
    coins: [1, 5, 10, 25, 50, 100],
    amounts: [68, 143, 91],
    currency: 'réis',
    customers: ['Um padeiro', 'Uma relojoeira', 'Um carteiro'],
  },
  {
    kind: 'coin-change',
    id: '5-2',
    title: 'Moedas de Além-Mar',
    brief:
      'Mercadores de Além-Mar só aceitam as próprias moedas: 1, 7 e 10 dobrões. A regra de sempre — a maior moeda que cabe — continua dando o menor número de moedas? Descubra.',
    objective: 'Dê o troco exato a 3 mercadores usando o menor número de moedas possível.',
    rules: [
      'Mesmas regras do guichê, com outro sistema de moedas: 1, 7 e 10.',
      'Cada entrega é definitiva: o relatório mostra se a solução foi ótima.',
    ],
    gearRule: '1 engrenagem por mercador atendido com o número mínimo de moedas.',
    hints: [
      'Antes de pegar a moeda de 10, pergunte-se: o que sobra depois dela?',
      'Para 14: 10 + 1 + 1 + 1 + 1 usa 5 moedas. Existe forma com 2.',
    ],
    coins: [1, 7, 10],
    amounts: [14, 21, 24],
    currency: 'dobrões',
    customers: ['Uma capitã', 'Um cartógrafo', 'Uma especieira'],
  },
  {
    kind: 'schedule',
    id: '5-3',
    title: 'A agenda da Máquina',
    brief:
      'A Grande Máquina só executa um pedido por vez, e cada pedido tem horário marcado para começar e terminar. Recusar pedidos custa reputação. Monte a agenda de amanhã atendendo o MÁXIMO de pedidos possível.',
    objective: 'Escolha o maior conjunto de pedidos sem sobreposição de horários.',
    rules: [
      'Clique num pedido para incluí-lo ou retirá-lo da agenda.',
      'Pedidos que se sobrepõem ficam vermelhos. Um pedido que termina às 11h é compatível com outro que começa às 11h.',
      'Só é possível enviar uma agenda válida (sem conflitos).',
    ],
    gearRule: '3 engrenagens com o máximo possível de pedidos; 2 com um a menos; 1 com qualquer agenda válida.',
    hints: [
      'Um pedido longo pode bloquear vários pedidos curtos.',
      'Pense em liberar a máquina o mais cedo possível para os pedidos seguintes.',
    ],
    dayStart: 8,
    dayEnd: 20,
    jobs: [
      j('A', 'Censo da cidade', 8, 14),
      j('B', 'Tábua de marés', 9, 11),
      j('C', 'Folha de pagamento', 10, 12),
      j('D', 'Horário dos trens', 11, 13),
      j('E', 'Mapa estelar', 12, 15),
      j('F', 'Cálculo da ponte', 13, 16),
      j('G', 'Previsão do tempo', 14, 17),
      j('H', 'Balancete', 15, 18),
      j('I', 'Rota dos correios', 17, 19),
      j('J', 'Tábua de logaritmos', 18, 20),
    ],
  },
  {
    kind: 'greedy-rule',
    id: '5-4',
    title: 'A regra da Máquina',
    brief:
      'A Mestra quer que a Máquina monte a própria agenda, todos os dias, com uma regra gulosa simples. Você escolhe a regra. O Duende vai procurar um dia em que ela falha — e um único dia basta para derrubá-la.',
    objective: 'Escolha uma regra gulosa que monte agendas ótimas em TODOS os dias de teste do Duende.',
    rules: [
      'Escolha uma das quatro regras. A Máquina a aplica passo a passo nos dias preparados pelo Duende.',
      'Se a regra atender menos pedidos que o possível em algum dia, ela é derrubada; escolha outra.',
      'Empates são sempre quebrados pela tarefa que começa mais cedo.',
    ],
    gearRule: '3 engrenagens se a primeira regra escolhida resistir; 2 na segunda; 1 depois.',
    hints: [
      'Uma tarefa longa que começa cedo pode bloquear o dia inteiro.',
      'Qual escolha deixa a máquina livre o mais cedo possível para o resto do dia?',
    ],
    days: [
      {
        title: 'Dia 1',
        dayStart: 8,
        dayEnd: 18,
        jobs: [j('A', 'Inventário geral', 8, 18), j('B', 'Tábua de marés', 9, 11), j('C', 'Folha de pagamento', 12, 14), j('D', 'Rota dos correios', 15, 17)],
      },
      {
        title: 'Dia 2',
        dayStart: 8,
        dayEnd: 18,
        jobs: [j('A', 'Censo do norte', 8, 13), j('B', 'Censo do sul', 13, 18), j('C', 'Aferição rápida', 12, 14)],
      },
      {
        title: 'Dia 3',
        dayStart: 8,
        dayEnd: 23,
        jobs: [
          j('a', 'Balancete', 8, 11),
          j('b', 'Mapa estelar', 12, 15),
          j('c', 'Cálculo da ponte', 16, 19),
          j('d', 'Tábua de logaritmos', 20, 23),
          j('m', 'Aferição', 14, 17),
          j('x1', 'Recado 1', 10, 13),
          j('x2', 'Recado 2', 10, 13),
          j('x3', 'Recado 3', 10, 13),
          j('y1', 'Recado 4', 18, 21),
          j('y2', 'Recado 5', 18, 21),
          j('y3', 'Recado 6', 18, 21),
        ],
      },
    ],
  },
]
