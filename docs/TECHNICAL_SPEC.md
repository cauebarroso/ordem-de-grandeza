# ESPECIFICAÇÃO TÉCNICA — *Ordem de Grandeza*

## 1. Stack
| Camada | Escolha | Por quê |
|---|---|---|
| Linguagem | TypeScript 7 (modo `strict`) | tipagem forte para regras de jogo e dados educacionais |
| UI | React 19 | componentes reutilizáveis; estado previsível |
| Build/dev | Vite 8 (+ `vite-plugin-singlefile`) | servidor rápido; build estático; build de arquivo único |
| Testes unitários | Vitest 5 | testa motores e conteúdo (correção acadêmica) |
| Testes E2E | Playwright (Chrome) | joga o jogo no navegador, mede layout e captura telas |
| Lint | oxlint (correção, React Hooks/Compiler, TS, unicorn, import, vitest) | rápido e rigoroso |
| Fontes | Fraunces, IBM Plex Sans/Mono, Source Serif 4 (OFL), embutidas | funciona offline; grego e símbolos matemáticos |
| Estilo | CSS puro com variáveis (design tokens) | identidade própria, sem framework |

**Sem backend, sem banco, sem autenticação, sem serviços pagos.** Gráficos, balanças, engrenagens,
gaveteiros e cofres são SVG/CSS desenhados no código.

## 2. Arquitetura
```
┌──────────────────── UI (React) ─────────────────────┐
│ screens/      telas (início, planta, caderno…)      │
│ components/   peças reutilizáveis (moldura, balança)│
│ phases/*/*.tsx  telas de cada mecânica              │
└───────────────┬─────────────────────────────────────┘
                │ chamam funções puras
┌───────────────▼─────────────────────────────────────┐
│ phases/*/*.ts   motores puros, sem React            │ ◄── Vitest
│ game/           campanha, progresso, caderno        │
│ lib/            racionais exatos, PRNG, formatação  │
└───────────────┬─────────────────────────────────────┘
┌───────────────▼─────────────────────────────────────┐
│ app/  roteador por hash · progresso (Context +      │
│       localStorage) · som (Web Audio) · animações   │
└─────────────────────────────────────────────────────┘
```
Regra seguida em todo o projeto: **toda regra de jogo e todo cálculo acadêmico vive em módulos
puros testáveis**; componentes só desenham estado e despacham ações.

## 3. Estrutura de diretórios (real)
```
src/
  main.tsx · App.tsx                 inicialização, roteamento de telas, título da aba
  app/
    router.ts        rotas por hash (#/planta, #/encomenda/3-2, #/caderno/…)
    progress.tsx     ProgressProvider (Context): save, ajustes, recordes
    storage.ts       localStorage seguro (nunca lança)            + storage.test.ts
    sound.ts         efeitos sintetizados com Web Audio
    useTicker.ts     animação quadro a quadro com "pular"; setTimeout com limpeza
  game/
    types.ts         LevelBase, LevelOutcome, Gears, LevelProps
    campaign.ts      PHASES (6 oficinas), união LevelDef, busca de níveis
    progressLogic.ts desbloqueio, recordes, selos, saneamento do save + progress.test.ts
    codex.tsx        páginas do Caderno da Ordem
    team.ts          créditos da equipe (editável)
  lib/
    rational.ts      racionais exatos com BigInt
    math.ts          ⌊log₂⌋, ⌈log₂⌉, ⌈log₃⌉, popcount…
    rng.ts           mulberry32 (PRNG com semente)
    format.ts        números pt-BR, notação científica, durações
    gear.ts          geometria de engrenagens em SVG             + lib.test.ts
  components/
    LevelShell.tsx   barra superior, ordem de serviço, dicas, relatório, recomeçar
    Layout.tsx       grade palco/painel, objetivo, feedback, bancada, relatório
    Balance.tsx · Gauge.tsx · Gears.tsx · Modal.tsx · Characters.tsx · Icon.tsx
  screens/           TitleScreen · IntroScreen · MapScreen · LevelScreen · CodexScreen
                     SettingsScreen · AboutScreen · DiplomaScreen
  phases/
    loops/       blocks.ts (peças, simulação, fórmulas) · levels.ts · GearMachine.tsx
                 LoopsBuildLevel.tsx · LoopsPredictLevel.tsx · loops.css · loops.test.ts
    asymptotic/  fn.ts (termos, avaliação exata, limites) · verify.ts (para todo n ≥ n₀)
                 levels.ts · GrowthChart.tsx · AsymptoticLevel.tsx · asymptotic.test.ts
    search/      adversaries.ts (linear, binário, moeda) · levels.ts
                 DrawerSearchLevel.tsx · CoinLevel.tsx · search.test.ts
    sorting/     merge.ts (intercalação adversária, plano, Huffman) · levels.ts
                 ManualMergeLevel.tsx · MergePlanLevel.tsx · MergeTree.tsx · sorting.test.ts
    greedy/      coins.ts (guloso, PD) · scheduling.ts (regras, ótimo) · levels.ts
                 CoinChangeLevel.tsx · ScheduleLevel.tsx · RuleLevel.tsx · Timeline.tsx
    np/          sat.ts (cláusulas, verificação, força bruta) · levels.ts
                 VaultLevel.tsx · CertificateLevel.tsx · np.test.ts
  styles/        tokens.css · fonts.css · base.css · ui.css · screens.css
e2e/             campaign.spec.ts · flow.spec.ts · layout.spec.ts · release.spec.ts · helpers.ts
scripts/         finalize-release.mjs (nomeia o arquivo único de entrega)
release/         ordem-de-grandeza.html (gerado por npm run build:single)
```

## 4. Modelagem de dados
```ts
type Gears = 0 | 1 | 2 | 3

interface LevelBase { id; title; brief; objective; rules: string[]; gearRule; hints: string[] }

type LevelDef =                                   // união discriminada por `kind`
  | LoopsBuildLevel | LoopsPredictLevel | AsymptoticLevel | DrawerSearchLevel | CoinLevel
  | ManualMergeLevel | MergePlanLevel | CoinChangeLevel | ScheduleLevel | RuleLevel
  | VaultLevel | CertificateLevel

interface LevelOutcome { success; gears; headline; stats: Stat[]; debrief: ReactNode }

interface SaveData {
  version: 1
  levels: Record<string, { gears; completed; attempts }>
  settings: { sound; reducedMotion; demoMode }
  seenIntro: boolean
}
```
`LevelScreen` escolhe o componente por `kind` num `switch` exaustivo (o compilador acusa qualquer
tipo de nível sem tela). Cada nível recebe `level` e `onFinish(outcome)`; a moldura aplica o limite
de engrenagens por dica, grava o recorde e mostra o relatório.

## 5. Estado
- **Global:** `ProgressProvider` guarda o `SaveData`. Desbloqueio é **derivado**
  (`isLevelUnlocked`, `isPhaseUnlocked`), nunca armazenado; assim não há estados inconsistentes.
- **Por nível:** estado local (`useState`) com transições feitas por funções puras dos motores
  (`binaryProbe`, `coinWeigh`, `planMerge`, `manualMove`, `verifyWitness`, `runRule`…).
  Recomeçar = remontar o componente com nova `key`.
- **Animações:** `useTicker` executa quadros com atraso e permite pular; com "reduzir animações"
  (ajuste do jogo ou preferência do sistema) vai direto ao fim.

## 6. Persistência
`localStorage`, chave `ordem-de-grandeza:v1`. Leitura e escrita com *try/catch*; dados estranhos
passam por `sanitizeSave` (valida versão, ids de nível e tipos). Sem armazenamento disponível, o
jogo funciona normalmente e a tela de Ajustes avisa que o progresso não será mantido.

## 7. Determinismo e correção
- Pesos, gavetas e certificados usam PRNG com semente fixa por nível: a demonstração é
  reprodutível.
- Os adversários respondem de forma **consistente** (testado: os valores revelados sempre admitem
  uma entrada válida) e escolhem a resposta mais desfavorável.
- O verificador do Tribunal usa racionais exatos (BigInt) e uma premissa de monotonicidade da razão
  f/g, verificada por teste até n = 10⁶ para cada alegação.

## 8. Acessibilidade e responsividade
- Interações por `<button>`/`<input>` com rótulos (`aria-label`), foco visível e navegação por
  teclado; modais com foco preso e `Esc`.
- Contraste: tinta `#1F2430` sobre papel `#F4EFE6` ≈ 14:1; estados não dependem só de cor
  (ícones ✓/✗, tracejados, rótulos diretos nos gráficos).
- `prefers-reduced-motion` respeitado; opção "Reduzir animações".
- Alvo principal 1280×720 (projetor) sem rolagem nas telas de jogo; testado também em 1920×1080 e
  390×844 (celular) sem rolagem horizontal.

## 9. Dependências
Produção: `react`, `react-dom` e quatro pacotes de fontes (arquivos usados localmente).
Desenvolvimento: `vite`, `@vitejs/plugin-react`, `vite-plugin-singlefile`, `typescript`, `vitest`,
`@playwright/test`, `oxlint`, `@types/*`.

## 10. Decisões técnicas
| Decisão | Alternativa descartada | Motivo |
|---|---|---|
| SVG próprio para gráficos | biblioteca de gráficos | controle do visual e da verificação; menos peso |
| Racionais com BigInt | ponto flutuante | igualdades de fronteira precisam ser decididas exatamente |
| Adversários explícitos | dados sorteados | o orçamento ótimo passa a ser **necessário**, não sorte |
| Build de arquivo único | só `dist/` | abre com duplo clique, sem servidor e sem internet |
| CSS com tokens | framework CSS | identidade visual própria |
| Roteador por hash próprio | react-router | 8 telas; links diretos para a demonstração |
| Som sintetizado (Web Audio) | arquivos de áudio | zero assets, nada a licenciar, desligável |
