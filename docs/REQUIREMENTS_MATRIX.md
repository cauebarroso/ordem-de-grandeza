# MATRIZ DE REQUISITOS — *Ordem de Grandeza*

Cada linha liga um requisito do enunciado da atividade ao lugar do jogo onde ele é atendido, à forma
de implementação, à evidência objetiva e ao modo de mostrar na avaliação. "E2E" = teste Playwright
em `e2e/`; "UT" = teste unitário em `src/**/*.test.ts`.

## 1. Requisitos do jogo (seção 4 do enunciado)

| # | Requisito | Onde no jogo | Como foi implementado | Evidência | Como demonstrar |
|---|---|---|---|---|---|
| 4.1 | **Objetivo definido** | Prólogo; ordem de serviço de cada encomenda; painel "Objetivo"; Diploma | Objetivo global (cumprir as 26 encomendas e obter o Diploma) e objetivo próprio por encomenda, sempre visível durante o jogo | E2E `flow.spec.ts` (prólogo → encomenda → planta; diploma ao concluir) | Mostrar o prólogo e o painel "Objetivo" de uma encomenda |
| 4.2 | **Regras claras** | Modal "Ordem de serviço" ao abrir cada encomenda (reabre no botão "Regras"); página "Como jogar" do Caderno | Regras específicas + regra de pontuação de cada encomenda; regras gerais no Caderno | Textos de todas as encomendas validados (UT `progress.test.ts`: título, briefing, objetivo, regras, ≥ 2 dicas) | Abrir uma encomenda e ler a ordem de serviço |
| 4.3 | **Conteúdo educacional integrado** | As 6 oficinas | As ações do jogador **são** as operações do algoritmo (comparar, pesar, sondar, intercalar, escolher, verificar) e os orçamentos vêm da análise | UT de cada motor (laços, notação, busca, ordenação, gulosos, SAT) | Na busca binária, mostrar que varrer estoura e dividir ao meio cabe em ⌈log₂(n+1)⌉ |
| 4.4 | **Interatividade** | Todas as encomendas | Montar laços, mover alavancas c e n₀, refutar com n, abrir gavetas, pesar moedas, fundir pilhas, dar troco, montar agenda, escolher regra, girar alavancas | 15 cenários (14 encomendas diferentes) jogados por script em E2E `campaign.spec.ts` | Jogar uma encomenda ao vivo |
| 4.5 | **Desafios progressivos** | Ordem das oficinas e das encomendas | Dentro de cada oficina a dificuldade sobe (ex.: n = 31 → 127; orçamentos apertam; regras gulosas com contraexemplos cada vez mais sutis); entre oficinas, os conceitos se apoiam (contar → classificar → aplicar → projetar → limites) | Desbloqueio sequencial (UT `progress.test.ts`; E2E `flow.spec.ts`) | Mostrar a planta com oficinas trancadas e a lista de encomendas |
| 4.6 | **Feedback ao jogador** | Durante a jogada (mensagens, balança, gavetas, lâmpadas, gráfico) e no relatório final | Feedback imediato a cada ação; mensagens específicas para erros comuns (ex.: "esqueceu a volta com i = 1"); relatório com "O que aconteceu / Por quê / Conceito" e engrenagens | E2E verifica mensagens (ex.: 1.3 mostra n(n+1)/2; 2.3 mostra a falha em n = 61; 5.4 mostra o contraexemplo do Dia 2) | Errar de propósito em 1.6 ou 2.3 e mostrar a explicação |
| 4.7 | **Funcionamento demonstrável** | `release/ordem-de-grandeza.html` e `npm run dev` | Build de arquivo único (abre offline com duplo clique); modo apresentação desbloqueia tudo | E2E `release.spec.ts` abre o arquivo via `file://` e joga; 56/56 E2E | Abrir o HTML no computador da sala |

## 2. Apresentação (seção 5)

| # | Item | Onde está preparado |
|---|---|---|
| 5.1 | Nome, objetivo e proposta | `docs/PRESENTATION_PLAN.md` §1–2; tela inicial e prólogo |
| 5.2 | Conteúdo educacional | `docs/PRESENTATION_PLAN.md` §3; `docs/ALGORITHM_CONTENT.md`; tela "Sobre o jogo" |
| 5.3 | Regras e mecânicas | `docs/PRESENTATION_PLAN.md` §4; `docs/GAME_DESIGN.md` §3–5 |
| 5.4 | Demonstração prática | Roteiro passo a passo em `docs/PRESENTATION_PLAN.md` §5 (com plano B) |
| 5.5 | Justificativa educacional | `docs/PRESENTATION_PLAN.md` §6 |
| — | Código-fonte ou link de acesso, com instruções de execução | Repositório público <https://github.com/cauebarroso/ordem-de-grandeza>, jogo online em <https://cauebarroso.github.io/ordem-de-grandeza/> e `README.md` (online, arquivo único, `npm run dev` ou build) |

## 3. Conteúdos sugeridos (seção 2) — todos cobertos

| Conteúdo do enunciado | Oficina / encomendas |
|---|---|
| Análise de complexidade e notação assintótica (O, Ω, Θ) | Oficina 2 (2.1–2.6) |
| Comparação de algoritmos quanto à eficiência | 3.1–3.3 (linear × binária), 4.2 (inserção × merge sort), 6.3 (polinomial × exponencial) |
| Estruturas de repetição e contagem de operações | Oficina 1 (1.1–1.6) |
| Busca e ordenação | Oficina 3 (busca), Oficina 4 (ordenação) |
| Divisão e conquista | 3.4 (divisão em três), 4.2–4.3 (merge sort, árvore de fusões) |
| Algoritmos gulosos | Oficina 5 (5.1–5.4); 4.3 (padrão ótimo de fusão = guloso de Huffman) |
| Otimização e tomada de decisão | 4.3, 5.1–5.4 (válido × ótimo); 6.1–6.3 (problemas de decisão) |
| P, NP e NP-completude | Oficina 6 (6.1–6.3) |

## 4. Orientações (seção 6)

| Orientação | Atendimento |
|---|---|
| Proposta original ou adaptação significativa | Conceito próprio (jogador = processador; Duende do Pior Caso como argumento de adversário; Tribunal de testemunhas c, n₀); comparação de 4 conceitos em `GAME_DESIGN.md` §1 |
| Conteúdo como parte da experiência, não só perguntas | Nenhuma encomenda é de múltipla escolha; as previsões numéricas (1.4, 1.6, 3.1, 4.1) seguem o ciclo prever → observar → explicar e são conferidas pela própria máquina |
| Modalidade | Opção A — jogo digital (React + TypeScript), com build web e arquivo único |
