# CONTEÚDO ACADÊMICO — *Ordem de Grandeza*

Este documento é a referência de correção do jogo. Cada número citado aqui é verificado por
testes automatizados (`src/**/*.test.ts`); a coluna "Teste" indica onde.

## 0. Premissas gerais (modelo de custo)

1. **Operação elementar** tem custo 1 e é definida explicitamente em cada oficina
   (batida do corpo do laço, abertura de gaveta, pesagem, verificação de cláusula).
2. **Tamanho da entrada** é *n* (número de gavetas, caixas, alavancas…). Funções de custo são
   definidas para inteiros n ≥ 1 e são não negativas.
3. **Pior caso** é o máximo de operações entre todas as entradas de tamanho n. No jogo, ele é
   produzido pelo **adversário** (o Duende), que responde de modo *consistente* com alguma
   entrada válida, mas escolhe sempre a resposta mais desfavorável. Quando o jogo fala de
   melhor caso ou caso médio, isso é dito explicitamente — **O, Ω e Θ não significam pior,
   melhor e médio caso**; são limitações de funções, e qualquer uma das três funções de custo
   (pior, melhor, média) pode ser limitada por O, Ω ou Θ.
4. `log₂` é logaritmo na base 2; ⌊x⌋ e ⌈x⌉ são piso e teto.
5. Intervalos de tempo da Oficina 5 são semiabertos: [s, f). Duas tarefas são compatíveis se uma
   termina antes ou exatamente quando a outra começa.

---

## 1. Oficina 1 — Contagem de operações em laços

### Conceito
O custo de um trecho de código é o número de vezes que a operação elementar (o corpo mais
interno) executa, expresso em função de n. Laços aninhados **somam** as iterações internas para
cada iteração externa: T(n) = Σ_{i} (iterações do laço interno para aquele i).

### Pseudocódigo das peças (soquetes)
| Peça | Iterações |
|---|---|
| `para i ← 1 até n` | n |
| `para i ← 1 até n − 1` | n − 1 |
| `para i ← 1 até 2n` | 2n |
| `i ← n; enquanto i ≥ 1: …; i ← ⌊i/2⌋` | ⌊log₂ n⌋ + 1 (valores n, ⌊n/2⌋, …, 1) |
| `i ← 1; enquanto i ≤ n: …; i ← 2i` | ⌊log₂ n⌋ + 1 (valores 1, 2, 4, …, ≤ n) |
| `para j ← 1 até i` | i |
| `para j ← i até n` | n − i + 1 |
| `para j ← i + 1 até n` | n − i |

### Encomendas e respostas
| # | Alvo | Resposta(s) corretas | Justificativa |
|---|---|---|---|
| 1.1 | n | `para i ← 1 até n` | um laço de n iterações |
| 1.2 | n² | `para i ← 1 até n` + `para j ← 1 até n` | Σ_{i=1}^{n} n = n² |
| 1.3 | n(n−1)/2 | (i de 1 a n, j de i+1 a n) **ou** (i de 1 a n−1, j de 1 a i) | Σ_{i=1}^{n}(n−i) = Σ_{k=0}^{n−1} k = n(n−1)/2 |
| 1.4 | prever | n = 64 → **7**; n = 1000 → **10** | valores 64,32,16,8,4,2,1; ⌊log₂ 1000⌋ + 1 = 9 + 1 |
| 1.5 | n(⌊log₂n⌋+1) | i de 1 a n + j dividindo por 2; ou i dividindo/dobrando + j de 1 a n | produto de n por ⌊log₂ n⌋ + 1 |
| 1.6 | prever | n = 16 → **31**; n = 1024 → **2047** | Σ_{k≥0} ⌊n/2^k⌋ = 2n − s₂(n) (s₂ = nº de bits 1); para n = 2^m: 2n − 1 |

**Por que 1.6 importa:** há dois laços aninhados, mas o custo é **Θ(n)**, não Θ(n log n) nem
Θ(n²): a soma n + n/2 + n/4 + … é uma série geométrica limitada por 2n. Contar "quantos laços
estão aninhados" não substitui somar as iterações.

### Erros prováveis e feedback
| Erro | Resposta típica | Feedback do jogo |
|---|---|---|
| Esquecer a última iteração (i = 1) | 6 para n = 64 | "o laço também roda com i = 1: são ⌊log₂ n⌋ + 1 voltas" |
| Confundir divisão por 2 com decremento | 64 | "esse seria um laço que diminui i de 1 em 1" |
| Off-by-one em triangulares | n(n+1)/2 | a máquina mostra a contagem real e a fórmula da peça escolhida |
| "Dois laços = n²" | 256 ou 80 para n = 16 | "o laço interno vai até i, que cai pela metade: some 16 + 8 + 4 + 2 + 1" |

### Verificação do aprendizado
O jogador precisa **construir** a estrutura que gera a contagem (não basta reconhecê-la) e
**prever** contagens antes de ver a máquina girar (ciclo prever–observar–explicar).

---

## 2. Oficina 2 — Notação assintótica

### Definições (como o jogo as aplica)
Para f, g: ℕ → ℝ≥0:
- f ∈ **O(g)** ⇔ ∃ c > 0, ∃ n₀ ≥ 1 tais que ∀ n ≥ n₀: f(n) ≤ c·g(n).
- f ∈ **Ω(g)** ⇔ ∃ c > 0, ∃ n₀ ≥ 1 tais que ∀ n ≥ n₀: f(n) ≥ c·g(n).
- f ∈ **Θ(g)** ⇔ ∃ c₁, c₂ > 0, ∃ n₀ ≥ 1 tais que ∀ n ≥ n₀: c₁·g(n) ≤ f(n) ≤ c₂·g(n).

O par (c, n₀) é a **testemunha**. Provar = exibir uma testemunha. Refutar = mostrar que, para
**qualquer** testemunha, existe n ≥ n₀ que viola a desigualdade (negação dos quantificadores).
O modo "refutar" do jogo é exatamente esse jogo de quantificadores: o Duende escolhe (c, n₀), o
jogador responde com n.

### Como o tribunal verifica "para todo n ≥ n₀" (correção do verificador)
Um gráfico finito não prova nada; por isso o verificador não olha só a janela visível. Para cada
alegação, seja r(n) = f(n)/g(n). Para todas as funções usadas, **r é monótona a partir de um
ponto T conhecido** e tem limite L ∈ [0, ∞] (demonstrações abaixo). Então:
- O vale com (c, n₀) ⇔ r(n) ≤ c para n₀ ≤ n < T (checado exatamente, n a n) **e**
  sup_{n≥max(n₀,T)} r(n) ≤ c, onde o supremo é r(max(n₀,T)) se r decresce, ou L se r cresce.
- Ω é simétrico com o ínfimo. Θ = O e Ω com o mesmo n₀.
- Quando há violação além da janela, o primeiro contraexemplo é encontrado por busca exponencial
  seguida de busca binária no trecho monótono, e o gráfico é ampliado até ele.
Polinômios são avaliados em aritmética racional exata (BigInt); log₂ é exato em potências de 2.

### Alegações
| # | f(n) | g(n) | Alegação | Verdade | r(n) e monotonicidade | Testemunha exemplo |
|---|---|---|---|---|---|---|
| 2.1 | 3n + 8 | n | O | ✔ | 3 + 8/n, decrescente, L = 3 | c = 4, n₀ = 8 (3n+8 ≤ 4n ⇔ n ≥ 8) |
| 2.2 | 2n² + 6n + 4 | n² | O | ✔ | 2 + 6/n + 4/n², decrescente, L = 2 | c = 3, n₀ = 7 (n² − 6n − 4 ≥ 0 ⇔ n ≥ 3+√13 ≈ 6,61) |
| 2.3 | n²/4 | n | O | ✘ | n/4, crescente, L = ∞ | para qualquer c: n = ⌊4c⌋ + 1 viola |
| 2.4 | n(n−1)/2 | n² | Ω | ✔ | (1 − 1/n)/2, crescente, L = 1/2 | c = 1/4, n₀ = 2 (⇔ n² ≥ 2n) |
| 2.5 | 2n² + 3n − 4 | n² | Θ | ✔ | 2 + 3/n − 4/n²: cresce até n = 3 (2,556) e decresce para 2 | c₁ = 1, c₂ = 3, n₀ = 1; ou c₁ = 2, c₂ = 3, n₀ = 2 |
| 2.6 | n·log₂ n | n² | Θ | ✘ | log₂n / n: máximo em n = 3, decresce para 0 | O vale (c₂ = 1); Ω falha para todo c₁ > 0 |

**Monotonicidade (demonstrações curtas):**
- 2.5: r'(x) = −3/x² + 8/x³ = (8 − 3x)/x³ < 0 para x > 8/3 ⇒ decrescente para n ≥ 3; e
  r(n) − 2 = (3n − 4)/n² > 0 para n ≥ 2 ⇒ r(n) > 2.
- 2.6: d/dx (ln x / x) = (1 − ln x)/x² < 0 para x > e ⇒ decrescente para n ≥ 3; limite 0.
- 2.1–2.4: somas de termos a/n^k com sinais uniformes (monotonicidade imediata).

**A armadilha da janela (2.3):** com a janela até n = 60, c = 15 parece funcionar
(n²/4 ≤ 15n ⇔ n ≤ 60). O tribunal mostra a falha em n = 61.

**Rodadas do Duende (refutação):**
- 2.3: (c, n₀) = (5, 10), (40, 50), (1000, 1000). Contraexemplos mínimos: 21, 161, 4001.
- 2.6 (o lado Ω falha): (c₁, c₂, n₀) = (1/4, 1, 4), (1/20, 1, 20), (1/100, 1, 100).
  Precisa-se de n ≥ n₀ com log₂ n < c₁·n. Menores contraexemplos: 17 (em n = 16 há igualdade:
  log₂16 = 4 = 16/4, que **não** viola), 144, ≈ 997. Como log₂ n / n → 0, sempre existe.

### Propriedades que o feedback explicita
- Constantes multiplicativas e termos de ordem menor não alteram a classe.
- Θ(g) = O(g) ∩ Ω(g).
- logₐ n = log_b n / log_b a: bases de logaritmo diferem por constante (Caderno).
- Hierarquia: 1 ≺ log n ≺ n ≺ n log n ≺ n² ≺ n³ ≺ 2ⁿ ≺ n! (cada uma é o(próxima)).
- "f = O(g)" é abuso de notação para f ∈ O(g).

### Erros prováveis
| Erro | Onde aparece | Feedback |
|---|---|---|
| Achar que o gráfico visível prova a alegação | 2.3 | contraexemplo além da janela + zoom automático |
| Achar que constante pequena muda a classe (¼n² "parece linear") | 2.3 | rodadas com c crescente; regra n = 4c + 1 |
| Achar que Θ é só "limite superior justo" | 2.6 | o lado superior resiste; o Duende só perde no lado inferior |
| Confundir O com pior caso | todas | enunciados dizem "no pior caso, a máquina faz f(n)…" |

---

## 3. Oficina 3 — Busca e limites inferiores

### Busca linear (dados sem ordem)
```
BUSCA-LINEAR(A[1..n], x)
  para i ← 1 até n
      se A[i] = x então devolva i
  devolva "ausente"
```
- Comparações: **melhor caso 1**, **pior caso n**, **caso médio (n+1)/2** (registro presente,
  posição uniforme). Pior caso Θ(n).
- **Limite inferior (adversário):** sem ordem, abrir uma gaveta só elimina ela mesma; o Duende
  responde "não está aqui" até restar uma gaveta. Qualquer estratégia precisa de n aberturas no
  pior caso.
- Na encomenda 3.1 (n = 12), após o nível o jogo simula 1000 buscas *sem* o Duende (posição
  aleatória) e mostra melhor, pior e média observada (≈ 6,5).

### Busca binária (dados ordenados)
```
BUSCA-BINÁRIA(A[1..n], x)
  ini ← 1; fim ← n
  enquanto ini ≤ fim
      meio ← ⌊(ini + fim)/2⌋
      se A[meio] = x então devolva meio
      senão se A[meio] < x então ini ← meio + 1
      senão fim ← meio − 1
  devolva "ausente"
```
- Pior caso: **⌊log₂ n⌋ + 1** comparações (de três vias); recorrência T(n) = T(⌊n/2⌋) + 1.
- **Limite inferior:** cada sondagem tem 3 resultados (achou / menor / maior), mas "achou" só
  ocorre uma vez; o adversário mantém sempre a **maior** parte. Com n posições possíveis, são
  necessárias ⌈log₂(n+1)⌉ sondagens no pior caso. Para n = 2^k − 1 as duas expressões coincidem:
  n = 31 → 5; n = 127 → 7.
- **Adversário do jogo:** mantém o intervalo [lo, hi] de posições possíveis. Ao sondar p dentro
  do intervalo, se (p − lo) ≥ (hi − p) responde "A[p] > x" (o registro fica à esquerda), senão
  "A[p] < x". Os valores exibidos vêm de duas sequências crescentes pré-sorteadas
  L[·] < x < R[·]; como toda posição revelada à esquerda é menor que toda posição revelada à
  direita, **sempre existe um vetor ordenado consistente** com tudo o que foi mostrado.

### Moeda falsa (divisão em três)
27 moedas, uma mais leve. Uma pesagem compara dois pratos com o **mesmo número** de moedas e tem
3 resultados. Com k pesagens distinguem-se no máximo 3^k casos ⇒ são necessárias ⌈log₃ n⌉
pesagens; dividir em três grupos iguais atinge o limite: 27 → 9 → 3 → 1 (3 pesagens). O Duende
escolhe o resultado que mantém o maior conjunto de suspeitas. log₃ n e log₂ n diferem por
constante: ambas são Θ(log n).

### Erros prováveis
| Erro | Feedback |
|---|---|
| Varrer da esquerda para a direita em dados ordenados | estoura o orçamento; relatório compara n com ⌈log₂(n+1)⌉ |
| Sondar fora do intervalo possível | "essa gaveta já estava descartada — sondagem desperdiçada" |
| Dividir em 2 na balança | o resultado "equilíbrio" é desperdiçado; relatório mostra 3^k |
| Acusar sem certeza | o Duende revela que era outra moeda consistente |

---

## 4. Oficina 4 — Ordenação e divisão e conquista

### Intercalação (merge)
```
INTERCALA(A[1..a], B[1..b])          ▷ A e B já ordenadas
  i ← 1; j ← 1; S ← []
  enquanto i ≤ a e j ≤ b
      se A[i] ≤ B[j] então S.anexa(A[i]); i ← i + 1     ▷ 1 comparação
      senão S.anexa(B[j]); j ← j + 1
  anexa o restante de A ou de B (sem comparações)
  devolva S
```
Pior caso: **a + b − 1** comparações; melhor caso: min(a, b).

**Adversário do jogo:** ao comparar as cabeças, responde de modo que sai a caixa da pilha com
**mais** elementos restantes. Assim nenhuma pilha esvazia cedo e a fusão custa exatamente
a + b − 1. É consistente porque pilhas distintas nunca foram comparadas entre si: qualquer
intercalação é possível.

### Merge sort e a árvore de fusões
```
MERGE-SORT(A, n)
  se n ≤ 1 então devolva A
  E ← MERGE-SORT(A[1..⌊n/2⌋]); D ← MERGE-SORT(A[⌊n/2⌋+1..n])
  devolva INTERCALA(E, D)
```
Recorrência no pior caso: T(1) = 0, T(n) = T(⌈n/2⌉) + T(⌊n/2⌋) + n − 1.
Para n = 2^k: **T(n) = n·log₂ n − n + 1**; n = 8 → 24 − 8 + 1 = **17**. T(n) = Θ(n log n).

Custo de qualquer sequência de fusões = Σ (a + b − 1) = Σ_{caixas} profundidade − (fusões).
- Fundir sempre "a pilha grande + 1 caixa" (inserção linear): 1 + 2 + … + 7 = **28** para n = 8
  = n(n−1)/2 = Θ(n²).
- Fundir em pares equilibrados: 4·1 + 2·3 + 1·7 = **17**.
- **Limite inferior** para qualquer ordenação por comparação: ⌈log₂ n!⌉; n = 8 → ⌈15,30⌉ = 16.
  Merge sort usa 17 (o ótimo absoluto para n = 8 é 16, obtido pelo algoritmo de Ford–Johnson);
  assintoticamente, log₂ n! = Θ(n log n), então merge sort é assintoticamente ótimo.

### Pilhas desiguais (padrão ótimo de fusão)
Pilhas ordenadas de tamanhos 8, 2, 5, 3, 7. Minimizar Σ(a + b − 1) equivale a minimizar Σ(a + b)
(o número de fusões é fixo: k − 1), que é o problema do padrão ótimo de fusão, resolvido pelo
**guloso de Huffman**: fundir sempre as duas menores.
- 2+3 → 5 (4); 5+5 → 10 (9); 7+8 → 15 (14); 10+15 → 25 (24). **Total ótimo = 51.**
- Da esquerda para a direita (8+2, +5, +3, +7): 9 + 14 + 17 + 24 = 64.
- Orçamento 54: 3 engrenagens com 51, 2 com até 53, 1 com até 54.

### Erros prováveis
| Erro | Feedback |
|---|---|
| Mover a caixa mais pesada na intercalação | "fora de ordem: a mais leve sai primeiro" |
| Pesar quando uma pilha acabou | "o resto já está em ordem: nenhuma comparação é necessária" |
| Crescer uma única pilha (inserção) | custo 28 > 20; relatório mostra as duas árvores |

---

## 5. Oficina 5 — Algoritmos gulosos

### Ideias centrais
Um algoritmo guloso constrói a solução por escolhas locais irrevogáveis. Ele é correto quando o
problema tem **propriedade da escolha gulosa** (existe solução ótima que contém a escolha
gulosa) e **subestrutura ótima**. Uma regra gulosa plausível pode ser falsa: **um único
contraexemplo a derruba**. Solução **válida** (respeita as restrições) ≠ solução **ótima**
(melhor valor possível).

### Troco
Guloso: repetir "use a maior moeda ≤ restante".
- Sistema {1, 5, 10, 25, 50, 100} é **canônico** (guloso sempre ótimo). Encomenda 5.1:
  68 → 50+10+5+1+1+1 (6); 143 → 100+25+10+5+1+1+1 (7); 91 → 50+25+10+5+1 (5).
- Sistema {1, 7, 10} **não** é canônico. Encomenda 5.2:
  | valor | guloso | ótimo |
  |---|---|---|
  | 14 | 10+1+1+1+1 (5) | 7+7 (2) |
  | 21 | 10+10+1 (3) | 7+7+7 (3) — empate |
  | 24 | 10+10+1+1+1+1 (6) | 10+7+7 (3) |
- O ótimo é calculado por **programação dinâmica**:
  `M[0] = 0; M[v] = 1 + min{ M[v − m] : moeda m ≤ v }`, custo Θ(v·k) para k moedas.
  O jogo exibe essa tabela no relatório.

### Seleção de intervalos (agenda da máquina)
```
GULOSO-TERMINA-PRIMEIRO(tarefas)
  ordene as tarefas por término crescente
  escolhidas ← []; último_fim ← −∞
  para cada tarefa t nessa ordem
      se t.início ≥ último_fim então escolhidas.anexa(t); último_fim ← t.fim
  devolva escolhidas                    ▷ Θ(n log n) pela ordenação
```
**Prova (troca):** seja g a tarefa que termina primeiro e O uma solução ótima cuja primeira
tarefa é o₁. Como fim(g) ≤ fim(o₁), trocar o₁ por g mantém O válida e do mesmo tamanho; logo
existe solução ótima contendo g. Repetindo no subproblema restante, o guloso é ótimo.

**Contraexemplos do Duende (encomenda 5.4)** — empates quebrados por início mais cedo:
| Regra | Dia | Resultado da regra | Ótimo |
|---|---|---|---|
| Começa mais cedo | [0,10), [1,3), [4,6), [7,9) | 1 | 3 |
| Menor duração | [0,5), [5,10), [4,6) | 1 | 2 |
| Menos conflitos | a=[0,3), b=[4,7), c=[8,11), d=[12,15), m=[6,9), 3× [2,5), 3× [10,13) | 3 | 4 |
| **Termina primeiro** | todos os dias acima | ótimo | — |

**Agenda manual (5.3):** 10 pedidos entre 8h e 20h; ótimo = 4 pedidos
(ex.: 9–11, 11–13, 13–16, 17–19).

---

## 6. Oficina 6 — P, NP e NP-completude

### Definições (versão para problemas de decisão)
- **Problema de decisão:** resposta sim/não. "Existe configuração das alavancas que acende todas
  as lâmpadas?" (SAT).
- **P:** problemas decidíveis em tempo polinomial no tamanho da entrada.
- **NP:** problemas cujas respostas "sim" têm um **certificado** verificável em tempo polinomial.
  Para SAT, o certificado é a própria configuração; verificar custa O(tamanho da fórmula).
- **P ⊆ NP.** Se P = NP é a questão em aberto mais famosa da Computação (um dos Problemas do
  Milênio do Clay Mathematics Institute).
- **NP-completo:** está em NP e todo problema de NP se reduz a ele em tempo polinomial.
  **Teorema de Cook–Levin** (Cook, 1971; Levin, 1973): SAT é NP-completo. Karp (1972) mostrou
  21 problemas NP-completos por reduções. Se algum NP-completo estiver em P, então P = NP.
- **NP não significa "não polinomial"**; significa "polinomial *não determinístico*"
  (equivalentemente, verificável em tempo polinomial).

### As fórmulas dos cofres (literal positivo = alavanca para cima)
- **6.1** (alavancas A–D): (A ∨ D), (B ∨ C), (¬A ∨ ¬B), (A ∨ C), (¬A ∨ ¬D), (¬C ∨ ¬D).
  Solução única: **A↑ B↓ C↑ D↓**. (Se A↓: A∨D ⇒ D↑ e A∨C ⇒ C↑, violando ¬C∨¬D. Logo A↑,
  então B↓, D↓ e, por B∨C, C↑.)
- **6.2** (alavancas A–H), 14 cláusulas:
  (C∨F∨G), (B∨G), (¬D∨E∨¬F), (C∨E), (¬B∨¬G), (¬A∨¬D∨¬G), (B∨¬E), (A∨B∨H), (¬G∨H), (D∨F),
  (¬B∨¬C), (¬B∨¬E), (B∨D∨E), (¬A∨¬C∨F).
  Solução única: **A↓ B↓ C↑ D↑ E↓ F↓ G↑ H↑**. Dedução: (B∨¬E) e (¬B∨¬E) ⇒ E↓; (C∨E) ⇒ C↑;
  (¬B∨¬C) ⇒ B↓; (B∨G) ⇒ G↑; (¬G∨H) ⇒ H↑; (B∨D∨E) ⇒ D↑; (¬A∨¬D∨¬G) ⇒ A↓; (¬D∨E∨¬F) ⇒ F↓.
  A partir de todas as alavancas abaixadas, a estratégia "girar a alavanca que mais acende
  lâmpadas" trava num mínimo local — é preciso raciocinar.

### Escala da força bruta (encomenda 6.3)
Premissa explícita e **generosa** com a força bruta: a máquina testa **10⁹ configurações por
segundo**. Com n alavancas há 2ⁿ configurações. Em 1 hora: 3,6·10¹² testes.
- 2⁴¹ ≈ 2,2·10¹² ≤ 3,6·10¹² < 2⁴² ≈ 4,4·10¹² ⇒ **maior cofre: n = 41**.
- n = 100: 2¹⁰⁰ ≈ 1,27·10³⁰ testes ≈ 4,0·10¹³ anos (≈ 2900 vezes a idade do universo).
- Cada alavanca a mais **dobra** o tempo; 10 alavancas a mais multiplicam por 1024.
- Verificar um certificado de um cofre com m lâmpadas de até 3 condições custa ≤ 3m operações.

**Nuances que o jogo declara:** resolvedores SAT modernos resolvem muitas instâncias grandes
usando heurísticas, mas nenhum algoritmo conhecido garante tempo polinomial no pior caso. Pequenas
instâncias de problemas NP-completos são fáceis; "NP-completo" fala de crescimento, não de
impossibilidade.

---

## 7. Referências
- CORMEN, T. H.; LEISERSON, C. E.; RIVEST, R. L.; STEIN, C. *Introduction to Algorithms*. 4. ed.
  MIT Press, 2022. (Trad.: *Algoritmos: Teoria e Prática*, GEN/LTC.)
- KLEINBERG, J.; TARDOS, É. *Algorithm Design*. Addison-Wesley, 2006. (cap. 4: gulosos,
  seleção de intervalos e contraexemplos.)
- ZIVIANI, N. *Projeto de Algoritmos com implementações em Pascal e C*. 3. ed. Cengage, 2011.
- TOSCANI, L. V.; VELOSO, P. A. S. *Complexidade de Algoritmos*. 3. ed. Bookman, 2012.
- KNUTH, D. E. Big Omicron and big Omega and big Theta. *SIGACT News*, 8(2), 1976.
- COOK, S. A. The complexity of theorem-proving procedures. *STOC*, 1971.
- KARP, R. M. Reducibility among combinatorial problems. 1972.
- HUFFMAN, D. A. A method for the construction of minimum-redundancy codes. *Proc. IRE*, 1952.
- BABBAGE, C. *Passages from the Life of a Philosopher*. 1864.
