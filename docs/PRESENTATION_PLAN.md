# PLANO DE APRESENTAÇÃO — *Ordem de Grandeza*

**Equipe:** Cauê Jadão, César Ribeiro e Augusto Pereira.

**Duração sugerida:** 10–12 minutos + perguntas. **Divisão sugerida (3 pessoas):**
P1 abertura, proposta, conteúdos e regras (§1–4, ≈ 4 min) · P2 demonstração (§5, ≈ 5–6 min) ·
P3 justificativa, conclusão e condução das perguntas (§6–8, ≈ 2 min + perguntas).
Quem assume cada parte é decisão da equipe.

---

## 0. Preparação (antes de começar)
1. Abrir `release/ordem-de-grandeza.html` no Chrome/Edge da sala (duplo clique; não precisa de
   internet). Plano B: versão online (<https://cauebarroso.github.io/ordem-de-grandeza/>) ou
   `npm run dev` num notebook.
2. Tela cheia (F11) e zoom do navegador em 100%. O jogo foi desenhado para 1280×720.
3. **Ajustes → Modo apresentação: ligado** (desbloqueia todas as encomendas).
4. Decidir o som (botão de alto-falante na barra superior). Em sala grande, ligado ajuda.
5. Deixar abertas, em outras abas, a planta (`#/planta`) e o caderno (`#/caderno`).

## 1. Abertura (≈ 30 s) — P1
- Mostrar a tela inicial. Ler a epígrafe de Babbage (1864): *"por qual caminho de cálculo a máquina
  pode chegar a esses resultados no menor tempo?"* — essa é, literalmente, a pergunta da disciplina.
- "Nosso jogo se chama **Ordem de Grandeza** — a expressão matemática e a Ordem dos Maquinistas."

## 2. Proposta e objetivo (≈ 1 min) — P1
- **Ideia central:** o jogador é o processador. Cada ação dele — abrir uma gaveta, pesar caixas,
  girar uma alavanca — é uma operação do algoritmo e gasta vapor. O orçamento vem da análise.
- **O Duende do Pior Caso:** nunca mente, mas sempre escolhe a resposta que mais atrasa. É o
  argumento de adversário usado nas provas de limite inferior, transformado em personagem.
- **Objetivo:** cumprir 26 encomendas em 6 oficinas e receber o Diploma da Ordem (selos de Latão,
  Prata ou Ouro conforme as engrenagens).

## 3. Conteúdos (≈ 1 min) — P1
Mostrar a planta (`#/planta`):

| Oficina | Conteúdo | Mecânica |
|---|---|---|
| 1 Engrenagens dos Laços | contagem de operações | montar laços; prever batidas |
| 2 Tribunal das Ordens | O, Ω, Θ | provar com testemunhas (c, n₀) ou refutar com contraexemplo |
| 3 Arquivo do Duende | busca, pior caso, limite inferior | sondar gavetas contra o adversário; moeda falsa |
| 4 Balança do Mercado | ordenação, divisão e conquista | intercalar com a balança; planejar fusões |
| 5 Guichê e Agenda | gulosos | troco; agenda; derrubar regras gulosas |
| 6 Cofre da Ordem | P, NP, NP-completude | cofres SAT; certificados; escala da força bruta |

## 4. Regras e mecânicas (≈ 1,5 min) — P1
- Cada encomenda abre uma **ordem de serviço** (objetivo, regras, como ganhar engrenagens).
- **Engrenagens 0–3** medem eficiência (ex.: busca binária com 5 aberturas = 3; com 6 = 2).
- **Derrota** (estourar o orçamento, acusar sem certeza) não é permanente: há relatório e nova
  tentativa. **Dica da Mestra** sempre disponível, mas limita a tentativa a 2 engrenagens.
- **Progressão:** encomendas e oficinas abrem em sequência; o **Caderno da Ordem** libera o
  conteúdo teórico de cada oficina.

## 5. Demonstração prática (≈ 5–6 min) — P2

Os resultados abaixo são determinísticos (sementes fixas), então a demonstração é reprodutível.

### Demo A — A cascata (Oficina 1, encomenda 1.6) — ≈ 1,5 min
*Mostra: início de partida, decisão, mecânica, feedback, conclusão.*
1. Planta → Oficina 1 → **1.6 A cascata** → ler a fala do Duende ("dois laços, n² batidas!") →
   **Mãos à obra**.
2. Mostrar o código: dois laços aninhados. Perguntar à turma: quantas batidas para n = 16?
3. Digitar **256** (a resposta "intuitiva") → **Ligar e conferir**. A máquina gira e bate **31**.
4. Ler o feedback (erro comum diagnosticado) e o **detalhamento**: i = 16 → 16, i = 8 → 8, …
   total 31.
5. **Próxima previsão** → n = 1024 → digitar **2047** → acerto.
6. **Concluir encomenda** → relatório: 2 engrenagens, "Por quê" (série geométrica) e o
   **Conceito**: dois laços aninhados, mas **Θ(n)**.

### Demo B — Gavetas em ordem (Oficina 3, encomenda 3.2) — ≈ 1,5 min
*Mostra: o pior caso como experiência.*
1. Abrir **3.2**. A ficha procurada aparece no topo; o chip "possíveis" mostra o intervalo.
2. Abrir a **gaveta 1** (estratégia ingênua): o Duende responde "está à direita" — só uma gaveta
   foi descartada; o medidor de vapor sobe.
3. Passar a abrir sempre o **meio do intervalo possível** (o chip indica "a a b"; o meio é
   ⌊(a + b)/2⌋). O Duende sempre escolhe o lado maior, mas cada abertura corta o intervalo ao meio.
4. Ao encontrar (6 aberturas neste roteiro): relatório com a trilha das aberturas, o limite
   **⌈log₂(n + 1)⌉ = 5** e o pseudocódigo da busca binária.
5. Se houver tempo, **Recomeçar** e fazer a versão perfeita (meio desde o início: 5 aberturas → 3
   engrenagens).

### Demo C — O quarto de quadrado (Oficina 2, encomenda 2.3) — ≈ 2 min
*Mostra: definição formal de O e o jogo de quantificadores.*
1. Abrir **2.3**: "n²/4 ∈ O(n)?" Escolher **Provar**.
2. Subir a alavanca **c até 15**: no gráfico (janela até n = 60) a curva 15·n parece ficar acima.
3. **Submeter prova** → rejeitada: **falha em n = 61**, fora da janela; o gráfico amplia sozinho.
   Lição: um gráfico finito não prova comportamento assintótico.
4. **Mudar de estratégia: refutar**. O Duende propõe c = 5, n₀ = 10 → digitar **21**
   (contraexemplo); depois c = 40, n₀ = 50 → **161**; c = 1000, n₀ = 1000 → **4001**.
5. Relatório: a regra geral (n = ⌊4c⌋ + 1 sempre quebra) e a negação formal da definição.

### Demo D (opcional, se houver tempo) — A regra da Máquina (5.4) — ≈ 1 min
Escolher **Menor duração** → cai no Dia 2 (contraexemplo mostrado na linha do tempo) → escolher
**Termina mais cedo** → resiste aos 3 dias → relatório com o **argumento de troca**.

### Fechamento da demo
Voltar à planta e abrir o **Caderno da Ordem** numa página (ex.: "2 · Notação O, Ω e Θ") para
mostrar o material de revisão desbloqueável.

### Plano B
- Arquivo não abre: usar a versão online (link no README), `npm run dev` ou outro navegador.
- Sem computador: as capturas de tela em `e2e/screenshots/` (geradas pelos testes) mostram todas as
  telas.

## 6. Justificativa educacional (≈ 1,5 min) — P3
1. **Aprender fazendo:** o aluno executa o algoritmo e *sente* o custo — 31 cliques contra 5 é
   mais convincente que uma tabela. A mecânica é o modelo de custo.
2. **Prever → observar → explicar** (White & Gunstone, 1992): antes de ligar a máquina, o aluno se
   compromete com uma previsão; o conflito com o resultado abre espaço para a explicação.
3. **Pior caso concreto:** o Duende transforma uma ideia abstrata (adversário, limite inferior) em
   oponente; vencer o Duende = ter um algoritmo bom para qualquer entrada.
4. **Definições formais em ação:** no Tribunal, provar é achar testemunhas (c, n₀) e refutar é
   vencer o jogo de quantificadores — exatamente a definição de O, Ω e Θ.
5. **Erro produtivo e feedback imediato** (Kapur, 2008): toda falha vem com o contraexemplo e a
   explicação; tentar de novo é imediato.
6. **Rigor:** todo número do jogo é conferido por testes automatizados (71 unitários, 56 de ponta a
   ponta); o tribunal decide "para todo n ≥ n₀" com aritmética exata.

## 7. Conclusão (≈ 30 s) — P3
- Seis oficinas, todos os conteúdos sugeridos pela atividade, 26 encomendas progressivas.
- Código-fonte, documentação e arquivo de execução entregues (README).
- "Cada operação conta — e agora o jogador sabe contar."

## 8. Perguntas prováveis (e respostas)
| Pergunta | Resposta curta |
|---|---|
| Por que não é um quiz? | Nenhuma encomenda é de múltipla escolha: o jogador age (abre, pesa, funde, monta). As previsões numéricas são conferidas pela própria máquina em seguida. |
| Como garantem que as respostas estão corretas? | Motores puros testados: fórmulas conferidas contra simulação; soluções dos cofres conferidas por força bruta; ótimos de fusão conferidos contra 400 ordens aleatórias; regra gulosa conferida contra força bruta em 500 instâncias. |
| O Duende trapaceia? | Não. Testes verificam que tudo o que ele revela é consistente com alguma entrada válida (ex.: as fichas reveladas sempre cabem num vetor ordenado). |
| Por que o merge sort usa 17 pesagens para 8 caixas se o limite é 16? | ⌈log₂ 8!⌉ = 16 é o limite para qualquer algoritmo; merge sort usa n·log₂n − n + 1 = 17; Ford–Johnson atinge 16. Assintoticamente, ambos são Θ(n log n). |
| O(n²) quer dizer pior caso? | Não: O, Ω e Θ limitam funções. Pior, melhor e caso médio dizem *qual* função se analisa. Está no Caderno e nos enunciados ("no pior caso, f(n)…"). |
| P = NP? | Problema em aberto. O jogo mostra a assimetria verificar × encontrar e diz explicitamente que ninguém conhece algoritmo polinomial para SAT. |
| Como medem o aprendizado? | Dentro do jogo: engrenagens (eficiência), previsões certas e erros registrados por encomenda. Não fizemos um estudo formal com alunos; seria o próximo passo (pré e pós-teste). |
| Quanto tempo para jogar tudo? | Estimativa de 50–70 minutos; cada encomenda leva de 2 a 4 minutos. |
