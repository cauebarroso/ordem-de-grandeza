# PLANO DE IMPLEMENTAÇÃO — *Ordem de Grandeza*

Plano elaborado antes do desenvolvimento; a coluna **Status** registra a execução.

## Etapas, ordem e dependências
| # | Etapa | Depende de | Arquivos principais | Critério de conclusão | Status |
|---|---|---|---|---|---|
| 1 | Preparação do projeto | — | `package.json`, `tsconfig*`, `vite.config.ts`, `.oxlintrc.json` | `npm run dev` sobe; lint e typecheck sem erros | ✅ |
| 2 | Bibliotecas base | 1 | `lib/rational.ts`, `lib/rng.ts`, `lib/format.ts`, `lib/math.ts` | testes de racionais e formatação passam | ✅ |
| 3 | Identidade visual | 1 | `styles/tokens.css`, `fonts.css`, `base.css`, `ui.css` | paleta, tipografia e componentes-base aplicados | ✅ |
| 4 | Tipos, campanha, progresso | 2 | `game/types.ts`, `game/campaign.ts`, `game/progressLogic.ts`, `app/progress.tsx`, `app/storage.ts` | desbloqueio e salvamento testados | ✅ |
| 5 | Navegação e telas | 3, 4 | `app/router.ts`, `screens/*` | início → prólogo → encomenda → relatório → planta | ✅ |
| 6 | Moldura de nível | 5 | `components/LevelShell.tsx`, `Layout.tsx`, `Gauge.tsx`, `Modal.tsx` | ordem de serviço, dicas, reinício, relatório | ✅ |
| 7 | Oficina 1 (laços) | 6 | `phases/loops/*` | 6 encomendas; fórmulas testadas contra simulação | ✅ |
| 8 | Oficina 2 (O, Ω, Θ) | 6 | `phases/asymptotic/*` | verificador exato testado; 6 encomendas | ✅ |
| 9 | Oficina 3 (busca) | 6 | `phases/search/*` | adversários consistentes testados; 4 encomendas | ✅ |
| 10 | Oficina 4 (ordenação) | 6 | `phases/sorting/*` | custo a+b−1 e ótimos (17, 51) testados; 3 encomendas | ✅ |
| 11 | Oficina 5 (gulosos) | 6 | `phases/greedy/*` | PD, ótimo de intervalos e contraexemplos testados; 4 encomendas | ✅ |
| 12 | Oficina 6 (P/NP) | 6 | `phases/np/*` | unicidade das soluções testada; 3 encomendas | ✅ |
| 13 | Caderno, diploma, ajustes, sobre | 7–12 | `game/codex.tsx`, `screens/*` | conteúdo desbloqueável; modo apresentação | ✅ |
| 14 | Animações e som | 7–12 | CSS por fase, `app/useTicker.ts`, `app/sound.ts` | respeitam "reduzir animações" e "som" | ✅ |
| 15 | Testes E2E e capturas | 7–14 | `e2e/*.spec.ts`, `playwright.config.ts` | uma encomenda (ou mais) de cada oficina jogada no navegador | ✅ 56/56 |
| 16 | Auditoria e correções | 15 | `docs/AUDIT_REPORT.md` | nenhum problema CRÍTICO ou ALTO em aberto | ✅ |
| 17 | Documentação final e entrega | 16 | `README.md`, `docs/*`, `release/` | arquivo único gerado e testado via `file://` | ✅ |

## Testes previstos → executados
- **Unitários (Vitest):** laços, notação, busca, ordenação, gulosos, P/NP, progresso, armazenamento
  — 71 testes, todos aprovados (detalhes em `TEST_REPORT.md`).
- **E2E (Playwright, Chrome):** campanha (15 cenários), fluxo (7), layout em 3 resoluções (33),
  arquivo único (1) — 56 testes, todos aprovados.
- **Técnicos:** `npm run lint` (0 erros, 0 avisos), `npm run typecheck` (0 erros), `npm run build`,
  `npm run build:single`.

## Desvios em relação ao plano original
- O cálculo de engrenagens ficou dentro de cada mecânica (regras diferentes por tipo de encomenda),
  em vez de um `scoring.ts` central; a moldura aplica só o limite comum (dicas → no máximo 2).
- Previsões das encomendas de "prever" são de tentativa única (a máquina revela a resposta ao
  girar), o que é coerente com o ciclo prever → observar → explicar.
- Foi acrescentado um teste ponta a ponta do arquivo único aberto via `file://`.
