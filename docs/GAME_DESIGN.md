# GAME DESIGN — *Ordem de Grandeza*

> *"Sempre que um resultado for buscado com o auxílio da Máquina, surgirá a pergunta:
> por qual caminho de cálculo a máquina pode chegar a esses resultados no menor tempo?"*
> — Charles Babbage, *Passages from the Life of a Philosopher* (1864), tradução livre.

---

## 1. Exploração de conceitos

Antes de escolher a proposta, quatro conceitos foram comparados. Notas de 1 (fraco) a 5 (forte).

### Conceito A — *Torre Assintótica* (tower defense)
Ondas de "entradas" com tamanho *n* crescente avançam; o jogador posiciona torres-algoritmo
(O(n), O(n log n), O(n²)…) com custos de construção diferentes. Uma entrada passa se o
algoritmo não a processa dentro do tempo.
- **A favor:** dinâmico, visualiza bem cruzamento de curvas e constantes vs. crescimento.
- **Contra:** algoritmos viram "caixas-pretas" com rótulos; a decisão degenera em "sempre a
  torre de menor ordem"; cobre mal gulosos, busca e P/NP; balanceamento caro de implementar.

### Conceito B — *Expresso Logístico* (simulador de gestão)
O jogador administra uma transportadora: buscar pacotes, ordenar cargas, montar rotas, carregar
caminhões. O "dinheiro" é tempo de CPU.
- **A favor:** problemas reais e reconhecíveis.
- **Contra:** gestão tende a interface de *dashboard* (explicitamente indesejada); as decisões
  viram menus "escolha o algoritmo", aproximando-se de um quiz.

### Conceito C — *Masmorra dos Laços* (roguelike)
Cada sala é um trecho de código; monstros se multiplicam conforme os laços.
- **A favor:** apelo lúdico alto.
- **Contra:** a ligação entre combate e conteúdo é metafórica e frágil; alto risco de o conteúdo
  aparecer só como "pergunta para abrir a porta".

### Conceito D — *Ordem de Grandeza* (o jogador é o processador) ✅
Numa oficina movida a vapor, a Grande Máquina cobra **uma unidade de vapor por operação
elementar**. O jogador executa, com as próprias mãos, as operações dos algoritmos — abrir uma
gaveta, pesar duas caixas, fundir pilhas, montar laços, escolher tarefas, girar alavancas — com
**orçamentos derivados da análise assintótica**. Um adversário, o **Duende do Pior Caso**,
responde sempre de forma consistente, mas escolhe a resposta que mais atrasa o jogador
(argumento de adversário), tornando o *pior caso* uma experiência concreta.
- **A favor:** a mecânica **é** o modelo de custo; o jogador sente a diferença entre Θ(n) e
  Θ(log n) no número de cliques; o adversário ensina pior caso e limites inferiores; cada fase
  usa uma mecânica distinta, mas o mesmo "idioma" (orçamento de operações).
- **Contra:** exige seis mini-mecânicas bem acabadas; puzzles precisam de bom balanceamento.

| Critério | A Torre | B Logística | C Masmorra | **D Ordem de Grandeza** |
|---|:-:|:-:|:-:|:-:|
| Originalidade | 3 | 2 | 3 | **5** |
| Potencial pedagógico | 3 | 3 | 2 | **5** |
| Criatividade das mecânicas | 3 | 2 | 3 | **5** |
| Diversão / engajamento | 5 | 3 | 5 | **4** |
| Viabilidade técnica | 3 | 4 | 2 | **4** |
| Potencial de demonstração | 4 | 3 | 3 | **5** |
| Profundidade dos conceitos | 2 | 3 | 2 | **5** |
| Aderência à atividade (não-quiz) | 3 | 2 | 2 | **5** |
| **Total** | 26 | 22 | 22 | **38** |

**Decisão:** Conceito D. É o único em que *jogar corretamente* e *raciocinar corretamente sobre
o custo do algoritmo* são a mesma coisa. Não é o mais complexo tecnicamente — é o que oferece a
melhor combinação de rigor, jogabilidade, originalidade e confiabilidade na demonstração.

---

## 2. Identidade

| Item | Definição |
|---|---|
| **Nome** | *Ordem de Grandeza* — trocadilho entre a expressão matemática e a **Ordem** (guilda) dos Maquinistas |
| **Slogan** | "Cada operação conta." |
| **Universo** | Uma oficina do século XIX, inspirada (de forma fictícia) na Máquina Analítica. A Grande Máquina gasta vapor a cada operação, e o carvão é caro. |
| **Protagonista** | Você, aprendiz que quer ingressar na Ordem dos Maquinistas. |
| **Mentora** | **Mestra Teodora** — engenheira-chefe; dá as ordens de serviço e as dicas. |
| **Antagonista** | **Duende do Pior Caso** — criatura da máquina que *nunca mente*, mas sempre escolhe, entre as respostas possíveis, a que mais atrasa você. Personifica o argumento de adversário. |
| **Moeda/recompensa** | Engrenagens de latão (0 a 3 por encomenda). |
| **Fim** | Diploma da Ordem com selo de Latão, Prata ou Ouro. |

### Direção de arte
- **Conceito visual:** "papel, tinta e latão" — prancheta de engenharia, gravura técnica.
  Fundo de papel, traços em tinta, acentos em latão. Sem neon, sem gradientes chamativos.
- **Paleta:** papel `#F4EFE6`, tinta `#1F2430`, latão `#A8761F`, verdete (sucesso) `#2E6E62`,
  óxido (erro/Duende) `#A63A2B`, azul de projeto `#2F4F7F`.
- **Tipografia:** *Fraunces* (títulos, caráter de gravura), *IBM Plex Sans* (interface),
  *IBM Plex Mono* (pseudocódigo e contadores), *Source Serif 4* itálico (fórmulas, com grego).
  Todas embutidas no projeto — o jogo funciona sem internet.
- **Fundo claro de propósito:** projeta bem em salas de aula.
- **Movimento:** animações curtas com função (balança que inclina, engrenagem que gira a cada
  operação, gaveta que abre). Respeita `prefers-reduced-motion` e tem opção nos Ajustes.

---

## 3. Objetivo, público e regras gerais

- **Objetivo do jogador:** cumprir as 26 encomendas das 6 oficinas e obter o Diploma da Ordem.
- **Público-alvo:** estudantes de graduação em Computação cursando Análise e Projeto de
  Algoritmos (pré-requisito: lógica de programação e noções de funções).
- **Duração estimada:** 50–70 min para a campanha completa; 2–4 min por encomenda.

### Regras gerais
1. Cada **encomenda** (nível) tem uma ordem de serviço com objetivo, regras e orçamento.
2. **Toda ação que corresponde a uma operação do algoritmo consome vapor** (abrir gaveta = 1
   comparação; pesar = 1 comparação; etc.). Ações de organização (selecionar, desfazer seleção)
   são gratuitas.
3. **Derrota:** estourar o orçamento, acusar sem certeza, ou entregar solução inválida, conforme
   a encomenda. Derrota nunca é permanente: a explicação aparece e o jogador tenta de novo.
4. **Vitória:** cumprir o objetivo dentro do orçamento. Engrenagens (1–3) medem eficiência:
   3 = desempenho ótimo comprovado; 1 = concluiu.
5. **Dicas da Mestra:** disponíveis em toda encomenda. Usar dica limita aquela tentativa a
   2 engrenagens.
6. **Progressão:** encomendas e oficinas são desbloqueadas em sequência. O **Modo
   apresentação** (Ajustes) desbloqueia tudo para demonstrações.

---

## 4. Mecânica central: o orçamento de operações

O jogo inteiro usa a mesma regra: **o recurso escasso é o número de operações elementares**.
Os orçamentos não são arbitrários — vêm da análise:

| Encomenda | Orçamento | De onde vem |
|---|---|---|
| Busca em 31 gavetas ordenadas | 8 sondagens (3 engrenagens com 5) | ⌈log₂(n+1)⌉ = 5 é o ótimo no pior caso |
| Busca em 127 gavetas | 9 (3 engrenagens com 7) | ⌈log₂ 128⌉ = 7 |
| Moeda falsa entre 27 | 5 pesagens (3 engrenagens com 3) | ⌈log₃ 27⌉ = 3 |
| Ordenar 8 caixas | 20 pesagens (3 engrenagens com 17) | merge sort: n·log₂n − n + 1 = 17 |
| Fundir pilhas 8,2,5,3,7 | 54 (3 engrenagens com 51) | padrão ótimo de fusão (Huffman) = 51 |

O **Duende do Pior Caso** garante que esses números sejam *necessários*: contra ele, nenhuma
estratégia tem sorte.

---

## 5. Oficinas (fases) e encomendas (níveis)

### Oficina 1 — Engrenagens dos Laços · *contagem de operações*
**Mecânica:** montar máquinas encaixando cabeçalhos de laço (pseudocódigo) em soquetes; ligar a
máquina e ver as engrenagens girarem e o contador bater. A máquina é testada para vários *n* e
comparada com a contagem exigida. Há também encomendas de **previsão** (prever → observar →
explicar): o jogador prevê quantas batidas um código dará e a máquina mostra a verdade.

| # | Encomenda | Tipo | Alvo |
|---|---|---|---|
| 1.1 | Uma batida por peça | montar | T(n) = n |
| 1.2 | Todos com todos | montar | T(n) = n² |
| 1.3 | Cada par, uma vez | montar | T(n) = n(n−1)/2 |
| 1.4 | Pela metade | prever | laço que divide por 2: n = 64 e n = 1000 |
| 1.5 | Linha de montagem | montar | T(n) = n·(⌊log₂ n⌋ + 1) |
| 1.6 | A cascata | prever | dois laços aninhados que somam 2n − 1 (n = 16, n = 1024) |

**Engrenagens:** montar — 3 se acertar na 1ª ligação, 2 na 2ª, 1 depois; prever — 3 se as duas
previsões estiverem certas na 1ª tentativa, 2 com um erro, 1 depois.

### Oficina 2 — Tribunal das Ordens · *O, Ω e Θ*
**Mecânica:** um construtor alega, por exemplo, "minha máquina faz 2n² + 6n + 4 operações no
pior caso, e isso é O(n²)". O jogador decide **provar** ou **refutar**.
- **Provar:** ajustar as testemunhas (c, n₀) — alavancas que movem a curva c·g(n) e a linha n₀
  no gráfico. O tribunal verifica *para todo n ≥ n₀*, inclusive além da área visível.
- **Refutar:** o Duende propõe testemunhas (c, n₀) cada vez maiores; o jogador precisa apontar um
  n ≥ n₀ que quebra a desigualdade. Vencer três rodadas mostra que *nenhuma* constante serve.

| # | Alegação | Verdade | Lição |
|---|---|---|---|
| 2.1 | 3n + 8 ∈ O(n) | verdadeira | testemunhas; troca entre c e n₀ |
| 2.2 | 2n² + 6n + 4 ∈ O(n²) | verdadeira | constantes e termos menores |
| 2.3 | n²/4 ∈ O(n) | **falsa** | gráfico finito não prova nada (armadilha da janela) |
| 2.4 | n(n−1)/2 ∈ Ω(n²) | verdadeira | limite inferior |
| 2.5 | 2n² + 3n − 4 ∈ Θ(n²) | verdadeira | sanduíche c₁·g ≤ f ≤ c₂·g |
| 2.6 | n·log₂ n ∈ Θ(n²) | **falsa** | Θ exige os dois lados; O vale, Ω não |

**Engrenagens:** 3 = decisão certa e prova/refutação sem tentativa falha; 2 = um erro; 1 = mais.

### Oficina 3 — Arquivo do Duende · *busca, pior caso e limites inferiores*
**Mecânica:** gavetas fechadas; abrir uma = uma comparação. O Duende move o registro para onde
você ainda não olhou (sempre de forma consistente).

| # | Encomenda | Orçamento | Lição |
|---|---|---|---|
| 3.1 | Gavetas bagunçadas (12, sem ordem) | 12 | busca linear: pior caso n; melhor 1; média (n+1)/2 (simulação) |
| 3.2 | Gavetas em ordem (31) | 8 | dividir ao meio: ⌈log₂(n+1)⌉ = 5 |
| 3.3 | O grande arquivo (127) | 9 | Θ(log n): 127 gavetas, 7 sondagens |
| 3.4 | A moeda falsa (27 moedas, balança de pratos) | 5 | divisão em 3 partes: ⌈log₃ n⌉ = 3 |

### Oficina 4 — Balança do Mercado · *ordenação e divisão e conquista*
**Mecânica:** caixas com pesos ocultos; a única forma de saber a ordem é a balança (1 pesagem =
1 comparação). Pilhas ordenadas são **fundidas**; o Duende faz cada fusão de tamanhos a e b
custar a + b − 1 pesagens (pior caso). A decisão do jogador é **a ordem das fusões** — e é ela
que separa Θ(n²) (inserção) de Θ(n log n) (merge sort).

| # | Encomenda | Orçamento | Lição |
|---|---|---|---|
| 4.1 | Fusão à mão (4 + 4) | — | procedimento de intercalação; prever o custo (7) |
| 4.2 | Oito caixas | 20 (3 engr. com 17) | árvore de fusões equilibrada; T(n) = 2T(n/2) + n − 1 |
| 4.3 | Pilhas desiguais (8, 2, 5, 3, 7) | 54 (3 engr. com 51) | padrão ótimo de fusão: unir sempre as duas menores |

### Oficina 5 — Guichê e Agenda · *algoritmos gulosos*

| # | Encomenda | Lição |
|---|---|---|
| 5.1 | Troco no guichê (moedas 1, 5, 10, 25, 50, 100) | guloso é ótimo neste sistema |
| 5.2 | Moedas de Além-Mar (1, 7, 10) | guloso dá solução **válida**, mas não **ótima**; programação dinâmica |
| 5.3 | A agenda da Máquina (10 pedidos) | seleção de intervalos à mão: válido × ótimo |
| 5.4 | A regra da Máquina | escolher a regra gulosa; o Duende procura contraexemplos; só "termina primeiro" resiste |

### Oficina 6 — Cofre da Ordem · *P, NP e NP-completude*
**Mecânica:** cofres com alavancas (variáveis) e lâmpadas (cláusulas): uma lâmpada acende se
ao menos uma de suas condições for atendida — é o problema SAT.

| # | Encomenda | Lição |
|---|---|---|
| 6.1 | O cofre pequeno (4 alavancas, 6 lâmpadas) | problema de decisão; verificar uma configuração é rápido |
| 6.2 | O cofre do tesouro (8 alavancas, 14 lâmpadas) | espaço de busca 2ⁿ; a força bruta × raciocínio |
| 6.3 | O certificado | verificar um certificado custa O(n); encontrar por força bruta, até 2ⁿ: qual o maior cofre abrível em 1 hora? |

---

## 6. Pontuação, progressão e fim de jogo
- **Engrenagens:** até 3 por encomenda; total máximo 78. O melhor resultado de cada encomenda
  fica salvo.
- **Desbloqueio:** a encomenda seguinte abre ao concluir a anterior; a oficina seguinte abre ao
  concluir todas as encomendas da atual.
- **Caderno da Ordem:** ao entrar em cada oficina, o jogador desbloqueia a página do caderno com
  definições, pseudocódigo e erros comuns — material de revisão com finalidade real.
- **Diploma:** ao concluir a Oficina 6. Selo de **Ouro** (≥ 85% das engrenagens), **Prata**
  (≥ 60%) ou **Latão** (concluiu). Mostra o resumo por oficina e as ideias-chave aprendidas.
- **Jogar de novo:** qualquer encomenda pode ser repetida para melhorar engrenagens; o progresso
  pode ser zerado nos Ajustes.

## 7. Fluxo do jogador
```
Tela inicial ─► Prólogo (3 quadros) ─► Planta da Oficina (mapa)
      ▲                                      │ escolhe oficina/encomenda
      │                                      ▼
   Ajustes / Caderno / Sobre        Ordem de serviço (objetivo + regras)
                                              │
                                              ▼
                                   Jogo da encomenda  ◄── Dica da Mestra
                                              │ (vitória ou derrota)
                                              ▼
                       Relatório: engrenagens, o que aconteceu, por quê, conceito
                                              │
                         próxima encomenda / tentar de novo / mapa
                                              │ (após a Oficina 6)
                                              ▼
                                        Diploma da Ordem
```

## 8. Exemplos de desafios (como se joga)
- **Busca (3.2):** "Encontre a ficha nº 334 em 31 gavetas ordenadas; 8 aberturas." O jogador
  abre a gaveta 1, vê uma ficha menor que 334 → só ela é descartada (o Duende deixa a ficha à
  direita). Passa a abrir o meio do intervalo: 16, 24, 20, 18, 17 → encontrada em 6 aberturas.
  Quem divide ao meio desde o início termina em 5; quem varre da esquerda estoura o orçamento.
- **Tribunal (2.3):** "n²/4 ∈ O(n)?" Com a janela até n = 60, c = 15 parece funcionar. O
  tribunal verifica além da janela: falha em n = 61. Ao refutar, o jogador vence o Duende três
  vezes (c = 5, 40, 1000) e descobre a regra geral: para qualquer c, n = 4c + 1 quebra a
  desigualdade.
- **Balança (4.2):** fundir 1+1, depois 2+1, 3+1… custa 28 pesagens (inserção) e estoura o
  orçamento de 20; fundir em pares equilibrados custa 17 (merge sort).
- **Agenda (5.4):** escolhendo "menor duração primeiro", o Duende apresenta um dia com tarefas
  [0,5), [5,10) e [4,6): a regra escolhe [4,6) e atende 1 pedido, quando 2 eram possíveis.
