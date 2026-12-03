# Ordem de Grandeza

**Serious game sobre Análise e Projeto de Algoritmos.** Numa oficina movida a vapor, cada operação
custa: o jogador é o processador e executa com as próprias mãos as operações dos algoritmos —
abrir gavetas, pesar caixas, fundir pilhas, montar laços, escolher tarefas, girar alavancas — com
orçamentos que vêm da própria análise assintótica. Um adversário, o **Duende do Pior Caso**, garante
que esses orçamentos são necessários, não sorte.

**Equipe:** Cauê Jadão, César Ribeiro e Augusto Pereira.

**Jogar online:** <https://cauebarroso.github.io/ordem-de-grandeza/> · **Código-fonte:**
<https://github.com/cauebarroso/ordem-de-grandeza>

- 6 oficinas, 26 encomendas (níveis), 78 engrenagens
- Conteúdos: contagem de operações em laços · O, Ω e Θ · busca e limites inferiores · ordenação e
  divisão e conquista · algoritmos gulosos · P, NP e NP-completude
- Funciona **offline**, num único arquivo HTML; testado no Google Chrome (o Edge usa o mesmo motor)

---

## 1. Como jogar agora (sem instalar nada)

- **Online:** <https://cauebarroso.github.io/ordem-de-grandeza/> (GitHub Pages).
- **Offline:** abra **`release/ordem-de-grandeza.html`** com duplo clique. O arquivo contém o jogo
  inteiro, com fontes, e não precisa de internet nem de servidor.

Use de preferência o Chrome ou o Edge (Firefox e Safari não foram testados).

> Para a apresentação: em **Ajustes → Modo apresentação**, todas as oficinas são desbloqueadas.

## 2. Rodar a partir do código-fonte

Pré-requisito: **Node.js 20 ou superior** (testado com Node 24 e npm 11).

```bash
npm install          # instala as dependências
npm run dev          # abre em http://localhost:5173
```

| Comando | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | build de produção em `dist/` (pode ser publicado em qualquer hospedagem estática, ex.: GitHub Pages) |
| `npm run build:single` | gera `release/ordem-de-grandeza.html`, um arquivo único autocontido |
| `npm run preview` | serve o conteúdo de `dist/` localmente |
| `npm test` | testes unitários (Vitest) — regras do jogo e correção acadêmica |
| `npm run test:e2e` | testes ponta a ponta (Playwright) — joga o jogo no navegador |
| `npm run lint` · `npm run typecheck` | análise estática (oxlint) e verificação de tipos (TypeScript) |
| `npm run check` | lint + tipos + testes unitários + build |

**Testes E2E:** usam o Google Chrome instalado. Sem Chrome, rode `npx playwright install chromium` e
use `PW_CHANNEL=chromium npm run test:e2e`. O teste do arquivo único exige `npm run build:single`
antes.

**Versão online:** o branch `gh-pages` contém só `index.html`, cópia de
`release/ordem-de-grandeza.html`. Para atualizá-la, rode `npm run build:single`, copie o arquivo
para `index.html` nesse branch e faça push.

## 3. Créditos da equipe

Os nomes da equipe aparecem em **Sobre o jogo** e vêm de `src/game/team.ts`. Para alterá-los,
edite esse arquivo e rode `npm run build:single` para atualizar o arquivo de entrega.

## 4. Estrutura

```
src/
  app/         roteador por hash, progresso (localStorage), som sintetizado, animações
  game/        campanha (oficinas e encomendas), regras de progresso, caderno, créditos
  phases/      uma pasta por oficina: motor puro (.ts) + testes + telas (.tsx) + estilos
  components/  peças reutilizáveis (moldura de nível, balança, medidor, modal, personagens…)
  screens/     telas: início, prólogo, planta, encomenda, caderno, ajustes, sobre, diploma
  styles/      identidade visual (tokens, fontes, componentes)
e2e/           testes Playwright
docs/          documentação (ver abaixo)
release/       arquivo único de entrega
```

## 5. Documentação

| Documento | Conteúdo |
|---|---|
| [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md) | conceitos avaliados, identidade, regras, fases, pontuação, fluxo |
| [docs/ALGORITHM_CONTENT.md](docs/ALGORITHM_CONTENT.md) | conteúdo acadêmico, respostas, premissas e referências |
| [docs/TECHNICAL_SPEC.md](docs/TECHNICAL_SPEC.md) | arquitetura, módulos, dados, estado e decisões técnicas |
| [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) | etapas, dependências e critérios de conclusão |
| [docs/REQUIREMENTS_MATRIX.md](docs/REQUIREMENTS_MATRIX.md) | cada requisito da atividade → onde e como é atendido |
| [docs/PRESENTATION_PLAN.md](docs/PRESENTATION_PLAN.md) | roteiro da apresentação e da demonstração ao vivo |
| [docs/TEST_REPORT.md](docs/TEST_REPORT.md) | testes executados e resultados |
| [docs/AUDIT_REPORT.md](docs/AUDIT_REPORT.md) | auditoria final com olhar de professor |

## 6. Solução de problemas

- **Progresso não salva:** alguns modos privados bloqueiam o `localStorage`; o jogo funciona, mas o
  progresso dura só até fechar a aba (a tela de Ajustes avisa).
- **Projetor com tela pequena:** o jogo foi desenhado para 1280×720; use zoom do navegador
  (Ctrl + / Ctrl −) se necessário.
- **Sem som:** o botão de alto-falante na barra superior liga/desliga os efeitos.
- **Windows + Vitest:** se `npm test` falhar com "Cannot read properties of undefined (reading
  'config')", abra o terminal na pasta usando a letra de unidade maiúscula (`C:\...`); é um problema
  conhecido de caminhos com `c:` minúsculo.

Licenças: código do projeto para fins acadêmicos; fontes Fraunces, IBM Plex e Source Serif 4 sob
SIL Open Font License 1.1.
