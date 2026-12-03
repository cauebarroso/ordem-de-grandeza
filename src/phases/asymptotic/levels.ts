import type { LevelBase } from '../../game/types'
import { rat, type Rational } from '../../lib/rational'
import { fn, term, type AsymFn } from './fn'
import type { Claim, Tail, Witness } from './verify'

export interface AsymptoticLevel extends LevelBase {
  kind: 'asymptotic'
  /** Quem alega e o quê (texto do tribunal). */
  plaintiff: string
  claim: Claim
  f: AsymFn
  g: AsymFn
  truth: boolean
  /** false = nível tutorial: só é possível provar. */
  allowRefute: boolean
  tail: Tail
  /** Janela inicial do gráfico: n de 1 até viewN. */
  viewN: number
  /** Posição inicial das alavancas (propositalmente inválida). */
  start: Witness
  /** Testemunhas do Duende no modo refutar (3 rodadas se a alegação é falsa; 1 válida se é verdadeira). */
  rounds: Witness[]
  /** Testemunha válida (alegações verdadeiras). */
  example?: Witness
  explanation: string
  generalization?: string
}

/** Valores disponíveis na alavanca c (racionais exatos). */
export const C_VALUES: Rational[] = [
  rat(1, 100), rat(1, 50), rat(1, 20), rat(1, 10), rat(1, 8), rat(1, 5), rat(1, 4), rat(1, 3), rat(2, 5),
  rat(1, 2), rat(2, 3), rat(3, 4), rat(1), rat(5, 4), rat(3, 2), rat(7, 4), rat(2), rat(9, 4), rat(5, 2),
  rat(3), rat(7, 2), rat(4), rat(9, 2), rat(5), rat(6), rat(7), rat(8), rat(9), rat(10), rat(11), rat(12),
  rat(14), rat(15), rat(16), rat(18), rat(20), rat(25), rat(30), rat(40), rat(50), rat(100),
]

const PROVE_RULES = [
  'Alavanca c multiplica g(n); a alavanca n₀ marca a partir de onde a desigualdade precisa valer.',
  'Antes de n₀ vale tudo: o tribunal só examina n ≥ n₀.',
  'Ao submeter, o tribunal verifica TODO n ≥ n₀ — inclusive muito além do gráfico.',
]
const DECIDE_RULES = [
  'Primeiro decida: PROVAR (exibir testemunhas) ou REFUTAR (derrubar qualquer testemunha).',
  'Provar: ajuste c (e n₀) e submeta; o tribunal verifica todo n ≥ n₀, mesmo fora do gráfico.',
  'Refutar: o Duende propõe testemunhas em 3 rodadas; aponte um n ≥ n₀ que viole a desigualdade.',
  'Você pode trocar de estratégia a qualquer momento.',
]
const GEARS = '3 engrenagens sem nenhum erro (decisão, prova rejeitada ou contraexemplo inválido); 2 com um erro; 1 com mais.'

export const ASYMPTOTIC_LEVELS: AsymptoticLevel[] = [
  {
    kind: 'asymptotic',
    id: '2-1',
    title: 'Primeira prova',
    brief:
      'No Tribunal das Ordens, ninguém ganha no grito: uma alegação só vale com testemunhas. Para provar que f(n) ∈ O(g(n)), basta exibir uma constante c e um ponto de partida n₀ tais que f(n) ≤ c·g(n) para todo n ≥ n₀.',
    objective: 'Prove que 3n + 8 ∈ O(n) encontrando testemunhas (c, n₀).',
    rules: PROVE_RULES,
    gearRule: GEARS,
    hints: [
      'Tente c = 4. Para quais valores de n vale 3n + 8 ≤ 4n?',
      '3n + 8 ≤ 4n ⇔ n ≥ 8. Então c = 4 e n₀ = 8 funcionam. Outra testemunha: c = 11 e n₀ = 1.',
    ],
    plaintiff: 'Anselmo, construtor da máquina de apurar votos, afirma: "No pior caso, minha máquina faz f(n) = 3n + 8 operações para n votos. Isso é O(n)."',
    claim: 'O',
    f: fn('3n + 8', term(3, 1), term(8, 0)),
    g: fn('n', term(1, 1)),
    truth: true,
    allowRefute: false,
    tail: { from: 1, trend: 'dec' },
    viewN: 20,
    start: { c: rat(1), n0: 1 },
    rounds: [{ c: rat(4), n0: 8 }],
    example: { c: rat(4), n0: 8 },
    explanation:
      'Para n ≥ n₀: 3n + 8 ≤ c·n ⇔ 8/n ≤ c − 3. Qualquer c > 3 funciona, desde que n₀ ≥ 8/(c − 3). Há uma troca entre as testemunhas: c maior permite n₀ menor (c = 11, n₀ = 1). Para provar, basta UMA testemunha.',
  },
  {
    kind: 'asymptotic',
    id: '2-2',
    title: 'Termos menores não mandam',
    brief:
      'Engenheiros adoram detalhar cada operação. Mas, para a ordem de crescimento, o que manda é o termo dominante. Prove isso ao tribunal.',
    objective: 'Prove que 2n² + 6n + 4 ∈ O(n²).',
    rules: PROVE_RULES,
    gearRule: GEARS,
    hints: [
      'O termo 2n² domina. Tente c = 3: para quais n vale 6n + 4 ≤ n²?',
      'n² − 6n − 4 ≥ 0 a partir de n = 7: (c = 3, n₀ = 7). Ou, desde n = 1: c = 2 + 6 + 4 = 12.',
    ],
    plaintiff: 'Clotilde, da máquina de tabelas, afirma: "No pior caso, faço 2n² + 6n + 4 operações. Isso é O(n²)."',
    claim: 'O',
    f: fn('2n² + 6n + 4', term(2, 2), term(6, 1), term(4, 0)),
    g: fn('n²', term(1, 2)),
    truth: true,
    allowRefute: false,
    tail: { from: 1, trend: 'dec' },
    viewN: 20,
    start: { c: rat(2), n0: 1 },
    rounds: [{ c: rat(3), n0: 7 }],
    example: { c: rat(3), n0: 7 },
    explanation:
      'Para n ≥ 1: 2n² + 6n + 4 ≤ 2n² + 6n² + 4n² = 12n². Com c = 3 o ponto de partida sobe para n₀ = 7 (n² − 6n − 4 ≥ 0 ⇔ n ≥ 3 + √13 ≈ 6,61). Constantes multiplicativas e termos de ordem menor não alteram a classe: todo polinômio de grau k com coeficiente líder positivo está em Θ(nᵏ).',
  },
  {
    kind: 'asymptotic',
    id: '2-3',
    title: 'O quarto de quadrado',
    brief:
      'Nem toda alegação é verdadeira. Agora você decide: PROVAR (exibir testemunhas) ou REFUTAR (mostrar que nenhuma testemunha resiste). Para refutar, o Duende escolhe as testemunhas e você precisa apontar um n que as derrube.',
    objective: 'Julgue a alegação "n²/4 ∈ O(n)": prove-a ou refute-a.',
    rules: DECIDE_RULES,
    gearRule: GEARS,
    hints: [
      'Compare n²/4 com c·n: n²/4 ≤ c·n ⇔ n ≤ 4c. O que acontece quando n passa de 4c?',
      'A alegação é falsa. Refute: para qualquer c que o Duende escolher, n = 4c + 1 (se for ≥ n₀) derruba a testemunha.',
    ],
    plaintiff: 'Dario afirma: "Minha máquina faz só n²/4 operações no pior caso — um quarto de n²! Com uma constante tão pequena, isso é O(n)."',
    claim: 'O',
    f: fn('n²/4', term(rat(1, 4), 2)),
    g: fn('n', term(1, 1)),
    truth: false,
    allowRefute: true,
    tail: { from: 1, trend: 'inc' },
    viewN: 60,
    start: { c: rat(1), n0: 1 },
    rounds: [
      { c: rat(5), n0: 10 },
      { c: rat(40), n0: 50 },
      { c: rat(1000), n0: 1000 },
    ],
    generalization:
      'Para qualquer c, n²/4 > c·n ⇔ n > 4c. Logo n = ⌊4c⌋ + 1 (ou qualquer n > 4c com n ≥ n₀) derruba qualquer testemunha: n²/4 ∉ O(n). A constante 1/4 só adia o problema — o crescimento continua quadrático.',
    explanation:
      'Armadilha da janela: olhando o gráfico até n = 60, c = 15 parece funcionar (n²/4 ≤ 15n ⇔ n ≤ 60), mas falha em n = 61. Um gráfico finito nunca prova um comportamento assintótico: é preciso um argumento válido para TODO n ≥ n₀.',
  },
  {
    kind: 'asymptotic',
    id: '2-4',
    title: 'O piso',
    brief:
      'O, Ω e Θ não são "pior, melhor e médio caso": são limites para funções. O(g) limita por cima; Ω(g) limita por baixo. Para Ω, a curva c·g(n) precisa ficar abaixo de f(n).',
    objective: 'Julgue a alegação "n(n − 1)/2 ∈ Ω(n²)".',
    rules: DECIDE_RULES,
    gearRule: GEARS,
    hints: [
      'Para Ω, use um c pequeno: c·n² precisa ficar POR BAIXO de n(n−1)/2 a partir de n₀.',
      'n(n − 1)/2 ≥ n²/4 ⇔ n ≥ 2. Tente c = 1/4 (0,25) e n₀ = 2.',
    ],
    plaintiff: 'Edite, organizadora do torneio, afirma: "Comparar cada par de jogadores custa n(n − 1)/2 operações. Isso cresce pelo menos como n²: está em Ω(n²)."',
    claim: 'Ω',
    f: fn('n(n − 1)/2', term(rat(1, 2), 2), term(rat(-1, 2), 1)),
    g: fn('n²', term(1, 2)),
    truth: true,
    allowRefute: true,
    tail: { from: 1, trend: 'inc' },
    viewN: 20,
    start: { c: rat(1), n0: 1 },
    rounds: [{ c: rat(1, 4), n0: 2 }],
    example: { c: rat(1, 4), n0: 2 },
    explanation:
      'n(n − 1)/2 ≥ c·n² ⇔ (1 − 1/n)/2 ≥ c. Para n ≥ 2, o lado esquerdo vale pelo menos 1/4: (c = 1/4, n₀ = 2) é testemunha. Curiosidade: c = 1/2 nunca serve, pois (1 − 1/n)/2 < 1/2 para todo n — mas basta UMA constante. Ω(n²) garante crescimento pelo menos quadrático.',
  },
  {
    kind: 'asymptotic',
    id: '2-5',
    title: 'O sanduíche',
    brief:
      'Θ é o veredito mais forte: f cresce exatamente como g, a menos de constantes. É um sanduíche: c₁·g(n) ≤ f(n) ≤ c₂·g(n), com o mesmo n₀ para os dois lados.',
    objective: 'Julgue a alegação "2n² + 3n − 4 ∈ Θ(n²)".',
    rules: DECIDE_RULES,
    gearRule: GEARS,
    hints: [
      'Ajuste as duas fatias: c₁ por baixo e c₂ por cima. O termo dominante é 2n².',
      'Para n ≥ 2: 2n² ≤ 2n² + 3n − 4 (pois 3n ≥ 4) e 2n² + 3n − 4 ≤ 3n² (pois n² − 3n + 4 > 0). Tente c₁ = 2, c₂ = 3, n₀ = 2.',
    ],
    plaintiff: 'Fábio, da prensa hidráulica, afirma: "Minha máquina faz 2n² + 3n − 4 operações no pior caso. Isso é Θ(n²) — nem mais, nem menos."',
    claim: 'Θ',
    f: fn('2n² + 3n − 4', term(2, 2), term(3, 1), term(-4, 0)),
    g: fn('n²', term(1, 2)),
    truth: true,
    allowRefute: true,
    tail: { from: 3, trend: 'dec' },
    viewN: 20,
    start: { c1: rat(1, 2), c2: rat(1), n0: 1 },
    rounds: [{ c1: rat(2), c2: rat(3), n0: 2 }],
    example: { c1: rat(2), c2: rat(3), n0: 2 },
    explanation:
      'Θ(g) = O(g) ∩ Ω(g): é preciso limitar por cima E por baixo a partir do mesmo n₀. Para n ≥ 2: 2n² ≤ 2n² + 3n − 4 ≤ 3n². Também serve (c₁ = 1, c₂ = 3, n₀ = 1). O termo 2n² fixa a classe; 3n − 4 é irrelevante para a ordem de crescimento.',
  },
  {
    kind: 'asymptotic',
    id: '2-6',
    title: 'Verdade pela metade',
    brief:
      'Último caso do dia. Uma afirmação pode ser verdadeira de um lado e falsa do outro — e Θ exige os dois.',
    objective: 'Julgue a alegação "n·log₂ n ∈ Θ(n²)".',
    rules: DECIDE_RULES,
    gearRule: GEARS,
    hints: [
      'Θ exige dois lados. O lado de cima (n·log₂ n ≤ n²) é verdadeiro. E o de baixo?',
      'Para c₁·n² ≤ n·log₂ n seria preciso c₁·n ≤ log₂ n. Mas n cresce muito mais rápido que log₂ n: escolha n bem grande.',
    ],
    plaintiff: 'Gaspar, o ordenador, afirma: "Meu método faz n·log₂ n comparações. Como n·log₂ n ≤ n², isso é Θ(n²)."',
    claim: 'Θ',
    f: fn('n·log₂ n', term(1, 1, 1)),
    g: fn('n²', term(1, 2)),
    truth: false,
    allowRefute: true,
    tail: { from: 3, trend: 'dec' },
    viewN: 30,
    start: { c1: rat(1, 2), c2: rat(1), n0: 1 },
    rounds: [
      { c1: rat(1, 4), c2: rat(1), n0: 4 },
      { c1: rat(1, 20), c2: rat(1), n0: 20 },
      { c1: rat(1, 100), c2: rat(1), n0: 100 },
    ],
    generalization:
      'Como log₂ n / n → 0, para qualquer c₁ > 0 existe n a partir do qual log₂ n < c₁·n, isto é, n·log₂ n < c₁·n². O lado Ω sempre cai. Conclusão: n·log₂ n ∈ O(n²) (verdadeiro, mas frouxo), n·log₂ n ∉ Θ(n²). O veredito correto é Θ(n log n).',
    explanation:
      'Θ não é "um limite superior qualquer": é um limite justo, por cima e por baixo. O(n²) é verdade para n·log₂ n, assim como O(n³) e O(2ⁿ) — mas só Θ(n log n) descreve seu crescimento exato.',
  },
]
