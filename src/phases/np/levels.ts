import type { LevelBase } from '../../game/types'
import type { Clause } from './sat'

export interface VaultLevel extends LevelBase {
  kind: 'vault'
  n: number
  clauses: Clause[]
  /** Máximo de configurações distintas visitadas para 3 e 2 engrenagens. */
  gearLimits: [number, number]
}

export interface CertificateLevel extends LevelBase {
  kind: 'certificate'
  bigN: number
  bigM: number
  seed: number
  /** Configurações testadas por segundo pela força bruta (premissa generosa). */
  rate: number
  /** Tempo disponível, em segundos. */
  budgetSeconds: number
}

export const NP_LEVELS: (VaultLevel | CertificateLevel)[] = [
  {
    kind: 'vault',
    id: '6-1',
    title: 'O cofre pequeno',
    brief:
      'Esta é a última oficina. O Cofre da Ordem abre quando TODAS as lâmpadas acendem. Cada lâmpada tem uma plaqueta com condições — "A↑ ou D↑", por exemplo — e acende se pelo menos uma delas for verdadeira. Este é o problema SAT.',
    objective: 'Abra o cofre de 4 alavancas: acenda as 6 lâmpadas ao mesmo tempo.',
    rules: [
      'Clique numa alavanca para virá-la para cima (↑) ou para baixo (↓).',
      'As lâmpadas mostram na hora quais condições estão satisfeitas: verificar é rápido.',
      'O contador registra quantas configurações diferentes você testou.',
    ],
    gearRule: '3 engrenagens testando até 5 configurações; 2 até 9; 1 acima disso.',
    hints: [
      'Comece pelas lâmpadas apagadas: o que precisa mudar para cada uma acender?',
      'Se A↑, então "não A ou não B" obriga B↓ e "não A ou não D" obriga D↓. Daí "B ou C" exige C↑.',
    ],
    n: 4,
    clauses: [
      [1, 4],
      [2, 3],
      [-1, -2],
      [1, 3],
      [-1, -4],
      [-3, -4],
    ],
    gearLimits: [5, 9],
  },
  {
    kind: 'vault',
    id: '6-2',
    title: 'O cofre do tesouro',
    brief:
      'O cofre do tesouro tem 8 alavancas: 2⁸ = 256 configurações possíveis. Testar uma configuração é instantâneo — as lâmpadas fazem isso por você. Encontrar a configuração certa é outra história. Raciocine antes de girar.',
    objective: 'Abra o cofre de 8 alavancas e 14 lâmpadas.',
    rules: [
      'Mesmas regras: cada lâmpada acende se pelo menos uma de suas condições valer.',
      'Ir girando a alavanca que acende mais lâmpadas pode levar a um beco sem saída.',
      'Quando abrir, compare seu número de testes com o da força bruta.',
    ],
    gearRule: '3 engrenagens testando até 12 configurações; 2 até 30; 1 acima disso.',
    hints: [
      'Procure lâmpadas com só duas condições: elas forçam escolhas. Veja "B↑ ou E↓" e "B↓ ou E↓": o que acontece com E nos dois casos?',
      'E↓ é obrigatória. Então "C↑ ou E↑" exige C↑; "B↓ ou C↓" exige B↓; "B↑ ou G↑" exige G↑; continue puxando o fio.',
    ],
    n: 8,
    clauses: [
      [3, 6, 7],
      [2, 7],
      [-4, 5, -6],
      [3, 5],
      [-2, -7],
      [-1, -4, -7],
      [2, -5],
      [1, 2, 8],
      [-7, 8],
      [4, 6],
      [-2, -3],
      [-2, -5],
      [2, 4, 5],
      [-1, -3, 6],
    ],
    gearLimits: [12, 30],
  },
  {
    kind: 'certificate',
    id: '6-3',
    title: 'O certificado',
    brief:
      'O Duende jura que abriu o Grande Cofre — 40 alavancas, 170 lâmpadas — e entrega a configuração como prova: um certificado. Conferir um certificado é rápido. Mas e se ninguém entregasse a resposta? A Ordem precisa saber até onde a força bruta consegue ir.',
    objective: 'Verifique os certificados do Duende e descubra o maior cofre que a força bruta abre em 1 hora.',
    rules: [
      'Primeiro, verifique os dois certificados do Duende: a máquina confere lâmpada por lâmpada.',
      'Depois, ajuste o número de alavancas n e responda: qual o MAIOR n que a força bruta garante abrir em até 1 hora?',
      'Premissa generosa: a força bruta testa 1 bilhão (10⁹) de configurações por segundo.',
    ],
    gearRule: '3 engrenagens acertando o maior n na 1ª resposta; 2 na 2ª; 1 depois.',
    hints: [
      'Com n alavancas há 2ⁿ configurações. 1 hora = 3.600 s = 3,6 × 10¹² testes.',
      '2⁴⁰ ≈ 1,1 × 10¹². Cada alavanca a mais dobra o tempo. Quantas vezes dá para dobrar antes de passar de 3,6 × 10¹²?',
    ],
    bigN: 40,
    bigM: 170,
    seed: 6303,
    rate: 1e9,
    budgetSeconds: 3600,
  },
]
