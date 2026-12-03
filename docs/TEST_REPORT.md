# RELATÓRIO DE TESTES — *Ordem de Grandeza*

Todos os resultados abaixo foram obtidos executando os comandos indicados no próprio projeto
(Windows 11, Node 24.15, Google Chrome 158). Nada aqui é estimado.

## 1. Resumo

| Verificação | Comando | Resultado |
|---|---|---|
| Análise estática | `npm run lint` (oxlint) | **0 erros, 0 avisos** |
| Tipos | `npm run typecheck` (TypeScript 7, `strict`) | **0 erros** |
| Testes unitários | `npm test` (Vitest) | **71/71 aprovados** (9 arquivos) |
| Testes ponta a ponta | `npm run test:e2e` (Playwright + Chrome) | **56/56 aprovados** |
| Build de produção | `npm run build` | ok — JS 427 kB (133 kB gzip), CSS 52 kB |
| Build de arquivo único | `npm run build:single` | ok — `release/ordem-de-grandeza.html` (≈ 930 kB, fontes embutidas) |

## 2. Testes unitários (correção acadêmica e regras)

| Arquivo | O que garante |
|---|---|
| `lib/lib.test.ts` (6) | racionais exatos (0,1 + 0,2 = 0,3 exatamente), logaritmos inteiros, formatação pt-BR (números e listas "A, B e C"), PRNG reprodutível |
| `phases/loops/loops.test.ts` (9) | **toda fórmula fechada coincide com a simulação para n = 1…128**; toda combinação de peças oferecida tem fórmula; cada nível tem solução e não aceita impostores até n = 256; previsões 7, 10, 31, 2047; cascata = 2n − 1 para n = 2⁰…2¹² |
| `phases/asymptotic/asymptotic.test.ts` (12) | avaliação exata; limites; **monotonicidade de f/g verificada até n = 10⁶** para cada alegação; testemunhas de exemplo válidas; nenhuma testemunha da grade prova uma alegação falsa; armadilha da janela (c = 15 falha em n = 61); contraexemplos mínimos 21, 161, 4001 e 17, 144, ≈ 997; igualdade em n = 16 não conta como contraexemplo |
| `phases/search/search.test.ts` (12) | linear exige n aberturas em qualquer ordem; média simulada ≈ (n+1)/2; **dividir ao meio atinge exatamente ⌈log₂(n+1)⌉**; 300 estratégias aleatórias nunca vencem o limite; **valores revelados sempre consistentes com um vetor ordenado** (200 partidas); moeda falsa: 3 pesagens com terços, mais com metades; acusação sem certeza falha |
| `phases/sorting/sorting.test.ts` (8) | fusão de a com b custa **exatamente a + b − 1** (81 pares); ótimos 17, 28, 51, 64, 33; merge sort = n·log₂n − n + 1; **400 ordens aleatórias nunca vencem Huffman**; ordem final consistente com todas as pesagens; erros da fusão à mão detectados |
| `phases/greedy/greedy.test.ts` (8) | **PD do troco = busca exaustiva** (3 sistemas, v ≤ 150); {1,5,10,25,50,100} canônico até 500; valores documentados; **"termina mais cedo" = ótimo por força bruta em 500 instâncias**; ótimo da agenda 5.3 = 4; cada regra errada falha no dia previsto |
| `phases/np/np.test.ts` (8) | **cofres com solução única** (força bruta); estado inicial com ≥ 3 lâmpadas apagadas; subida gulosa trava no cofre 6.2; certificado plantado válido e forjado inválido; maior n em 1 h = 41; n = 100 ≈ 4,0 × 10¹³ anos |
| `game/progress.test.ts` (7) | 26 encomendas com ids e textos completos; desbloqueio sequencial; recorde mantido; modo apresentação; saneamento de save corrompido; selos |
| `app/storage.test.ts` (1) | sem armazenamento disponível, nada lança erro |

## 3. Testes ponta a ponta (jogando no navegador)

**Campanha (`e2e/campaign.spec.ts`, 15 testes)** — cada oficina jogada por script, conferindo as
engrenagens no relatório:
1.1 acerto na 1ª ligação (3) · 1.3 erro por um diagnosticado e corrigido (2) · 1.6 previsões
31/2047 (3) · 2.1 prova com c = 4, n₀ = 8 (3) · 2.3 armadilha da janela + 3 refutações (1) ·
3.2 busca binária perfeita (3) · 3.2 varredura estoura o orçamento (derrota) · 3.4 moeda em 3
pesagens (3) · 4.1 fusão à mão (3) · 4.2 fusões equilibradas = 17 (3) · 5.2 troco ótimo (3) ·
5.4 regra derrubada e regra certa (2) · 6.1 (3) · 6.2 (3) · 6.3 certificados e n = 41 (2).

**Fluxo (`e2e/flow.spec.ts`, 7 testes)** — jogador novo (início → prólogo → encomenda → planta com
desbloqueio e contador 3/78); persistência após recarregar; encomenda trancada por link direto;
modo apresentação; dica limita a 2 engrenagens; páginas do caderno trancadas; diploma com Selo de
Ouro ao concluir.

**Layout (`e2e/layout.spec.ts`, 33 testes)** — 11 telas × 3 resoluções (1280×720, 1920×1080,
390×844): **sem rolagem horizontal e sem erros no console**; capturas salvas em
`e2e/screenshots/`.

**Arquivo único (`e2e/release.spec.ts`, 1 teste)** — abre `release/ordem-de-grandeza.html` via
`file://`, confirma as 4 famílias de fonte embutidas e joga a primeira encomenda sem erros.

## 4. Verificações manuais
- **Revisão visual** das capturas de todas as encomendas em 1280×720 (resolução de projetor) e das
  telas principais em 1920×1080 e 390×844. Problemas encontrados e corrigidos: painel lateral que
  transbordava (laços, tribunal, planta), pratos da balança cortados, setas ↑↓ renderizadas como
  emoji colorido nos certificados, glifo Θ ambíguo na tela inicial, cabeçalho do nível quebrando
  em três linhas no celular, medalhões sobrepostos na planta do celular.
- **Revisão de textos**: notação LaTeX crua (`Σ_{i=1}^{n}`) substituída por texto legível;
  saudações neutras ("Boas-vindas, aprendiz").
- **Créditos da equipe**: a tela "Sobre o jogo" não faz parte da suíte de layout; foi conferida por
  script no arquivo único em 1280×720 e 390×844 — linha "Equipe: Cauê Jadão, César Ribeiro e
  Augusto Pereira.", sem rolagem horizontal e sem erros no console.
- **Versão online** (<https://cauebarroso.github.io/ordem-de-grandeza/>): a página servida tem o
  mesmo tamanho do arquivo único; conferida por script no Chrome — carrega sem erros no console,
  encomenda 1.1 jogada até o relatório (3/3) e créditos corretos em 390×844, sem rolagem horizontal.
- **Paleta do gráfico** validada com o script de daltonismo da skill de visualização: separação
  ΔE 11,8 (protanopia) entre as curvas coloridas; f(n) em tinta neutra é intencional e tem
  codificação secundária (linha sólida × tracejada, rótulos diretos e legenda).

## 5. Limitações conhecidas (honestas)
- Testes automatizados executados apenas no **Chrome** (Chromium). O Edge usa o mesmo motor; Firefox
  e Safari **não foram testados** nesta máquina.
- Não houve teste com estudantes reais; não há medição empírica de aprendizagem.
- O som (Web Audio) foi verificado apenas quanto a não gerar erros; a qualidade sonora depende do
  equipamento da sala.
- A interação de "pintar" moedas arrastando foi desenhada para mouse e toque; no teclado, cada
  moeda é ativada individualmente (Enter/Espaço).
