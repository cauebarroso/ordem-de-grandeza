# AUDITORIA FINAL — com olhar de professor

Auditoria feita depois da implementação, jogando todas as encomendas, revisando capturas de tela em
três resoluções, relendo cada texto acadêmico e rodando toda a bateria de testes. Classificação:
**CRÍTICO** (compromete funcionamento ou correção acadêmica), **ALTO** (prejudica muito a
avaliação), **MÉDIO** (prejudica experiência ou apresentação), **BAIXO** (refinamento).

## 1. As perguntas do avaliador

| Pergunta | Resposta honesta |
|---|---|
| É realmente um *serious game*? | Sim. Há objetivo, recurso escasso (operações), adversário, derrota, progressão, pontuação, narrativa e fim (diploma). O conteúdo não é um apêndice: é a regra do jogo. |
| O conteúdo está integrado à experiência? | Sim. Abrir gaveta = comparação; pesar = comparação; fundir = intercalação; montar laços = estruturar o código; girar alavancas = atribuir variáveis. Os orçamentos são os limites da análise. |
| Aprende fazendo ou respondendo? | Fazendo, na grande maioria. Quatro encomendas pedem previsões numéricas (1.4, 1.6, 3.1, 4.1), sempre seguidas da execução real (prever → observar → explicar). A pergunta final de 6.3 é a mais próxima de "responder": um valor escolhido numa alavanca, com tempo da força bruta calculado ao vivo. |
| As decisões influenciam o jogo? | Sim: a escolha da gaveta muda o intervalo e o custo; a ordem das fusões muda o total; a regra gulosa escolhida cai ou resiste; estourar o orçamento é derrota. |
| As fases apresentam progressão? | Sim, dentro das oficinas (orçamentos mais apertados, n maior, contraexemplos mais sutis) e entre elas (contar → classificar → aplicar → projetar → limites da computação). |
| Os desafios estão corretos? | Todos os números são conferidos por testes (71 unitários): fórmulas contra simulação, ótimos contra força bruta, soluções únicas, consistência dos adversários, verificador exato para "todo n ≥ n₀". |
| O feedback é didático? | Imediato a cada ação e com relatório em três partes (o que aconteceu / por quê / conceito). Erros comuns têm mensagens próprias. |
| Há originalidade? | O conceito (jogador = processador; Duende = argumento de adversário; Tribunal de testemunhas c, n₀) não copia jogo existente. A moeda falsa é um quebra-cabeça clássico, adaptado com adversário e análise de limite inferior. |
| Pode ser demonstrado? | Sim: arquivo único que abre offline, versão online no GitHub Pages, modo apresentação e roteiro de demonstração com resultados reprodutíveis. |
| A apresentação explica as escolhas? | `PRESENTATION_PLAN.md` cobre proposta, conteúdos, mecânicas, demonstração, justificativa e perguntas prováveis. |
| Todos os requisitos obrigatórios foram cumpridos? | Sim — ver `REQUIREMENTS_MATRIX.md` (7 requisitos do jogo, 5 itens da apresentação, entrega de código e instruções). |

## 2. Problemas encontrados e corrigidos

| Nível | Problema | Correção | Verificação |
|---|---|---|---|
| ALTO | Em 1280×720, o painel lateral dos laços e do tribunal transbordava: o feedback ficava fora da tela durante a demonstração | Tabela de testes movida para o palco; gráfico mais compacto | Capturas 1280×720 revisadas; E2E de layout |
| ALTO | Certificados da oficina 6 mostravam ↑↓ como emoji colorido (fonte de fallback), ilegível no projetor | Certificado exibido em bits (1 = cima, 0 = baixo), agrupados de 10 em 10 | Captura revisada |
| MÉDIO | Leitura de `ref` durante a renderização na moldura de nível (limite de engrenagens por dica podia ficar desatualizado) | Sincronização por efeito | lint (regras do React Compiler) limpo; E2E "dica limita a 2 engrenagens" |
| MÉDIO | Callback de animação que se referenciava na própria inicialização | Função de passo local, sem autorreferência | lint limpo; E2E das animações |
| MÉDIO | Relatório da busca binária terminava a sequência em "→ 0" | Sequência até 1 gaveta + "a última abertura encontra a ficha" | Revisão do texto |
| MÉDIO | "Karp mostrou outros 21 problemas" — impreciso (a lista de 21 inclui o SAT) | "mostrou, por reduções, que 21 problemas clássicos são NP-completos" | Revisão do texto |
| MÉDIO | Diagrama P/NP listava busca e ordenação em P sem ressalva (P e NP são classes de problemas de decisão) | Rótulo "(versões de decisão)" e nota explicativa | Revisão do texto |
| MÉDIO | Notação LaTeX crua (`Σ_{i=1}^{n}`) em explicações; `log_b` cru no caderno | Texto legível e `<sub>` | Captura do relatório revisada |
| MÉDIO | Atributo de teste `data-middle` revelava no DOM a gaveta do meio | Removido; o teste passou a ler o intervalo como o jogador | E2E 3.2 aprovado |
| MÉDIO | No celular, cabeçalho do nível quebrava em três linhas e truncava o título; medalhões da planta se sobrepunham | Tópico oculto em telas estreitas; espaçamento maior | E2E de layout em 390×844 + capturas |
| MÉDIO | README dizia que o jogo funciona "em qualquer navegador moderno" e citava o Firefox, que nunca foi testado | Texto restrito ao que foi testado (Chrome; o Edge usa o mesmo motor) | Releitura do README contra o relatório de testes |
| BAIXO | Glifo Θ da tela inicial parecia "ΘH" (terminais da barra na fonte) | Θ desenhado em SVG | Captura revisada |
| BAIXO | Pratos da balança saíam da área visível | Braço e pratos redimensionados | Capturas 4.1/4.3 |
| BAIXO | Saudações com gênero ("Bem-vindo") | "Boas-vindas, aprendiz" | Revisão do texto |
| BAIXO | Arquivo único dependia de `favicon.svg` externo | Ícone embutido como data URI | E2E do arquivo único |
| BAIXO | Sem lugar para os nomes da equipe | `src/game/team.ts` exibido em "Sobre o jogo", com lista em português ("A, B e C") | Nomes preenchidos; tela conferida no arquivo único em 1280×720 e 390×844 |

**Problemas CRÍTICOS em aberto: nenhum.** Nenhum problema ALTO em aberto.

## 3. Limitações conhecidas (aceitas, com justificativa)

| Nível | Limitação | Por que foi aceita / como mitigar |
|---|---|---|
| MÉDIO | Testado apenas no Chrome (Edge usa o mesmo motor); Firefox e Safari não testados | Não há esses navegadores no ambiente de desenvolvimento. O código usa só APIs padrão. Recomenda-se apresentar no Chrome ou Edge. |
| MÉDIO | Sem avaliação empírica de aprendizagem (nenhum teste com alunos) | Fora do escopo e do prazo; o plano de apresentação diz isso explicitamente. Próximo passo natural: pré e pós-teste com uma turma. |
| BAIXO | A pergunta final de 6.3 tem formato de resposta numérica | É precedida da verificação de certificados e usa uma alavanca com o tempo da força bruta calculado ao vivo; o foco é estimar crescimento exponencial, não decorar. |
| BAIXO | Recomeçar zera o uso de dicas (é possível ler a dica e recomeçar para tentar 3 engrenagens) | Comportamento aceitável: o objetivo é aprender; quem leu a dica e acertou, aprendeu. |
| BAIXO | "Pintar" moedas arrastando só funciona com mouse/toque; no teclado é moeda a moeda | Continua jogável por teclado. |
| BAIXO | Arquivo único com ≈ 930 kB (fontes embutidas) | Abre instantaneamente; é o custo de funcionar offline com a identidade visual completa. |

## 4. Conclusão do auditor
O projeto atende a todos os requisitos do enunciado, com conteúdo correto e verificado e gameplay
em que agir bem e analisar bem são a mesma coisa. Os pontos fracos que restam — navegadores não
testados e ausência de medição de aprendizagem — estão declarados, não escondidos.
