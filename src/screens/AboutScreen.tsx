import { navigate } from '../app/router'
import { Icon } from '../components/Icon'
import { PHASES } from '../game/campaign'
import { COURSE, TEAM } from '../game/team'
import { listPt } from '../lib/format'

export function AboutScreen() {
  return (
    <main className="page page--narrow">
      <header className="page__header">
        <button className="btn btn--small" onClick={() => (window.history.length > 1 ? window.history.back() : navigate({ name: 'title' }))}>
          <Icon name="back" size={18} /> Voltar
        </button>
        <div>
          <span className="eyebrow">Ordem de Grandeza</span>
          <h1>Sobre o jogo</h1>
        </div>
      </header>
      <article className="panel prose">
        <p>
          <b>Ordem de Grandeza</b> é um <i>serious game</i> para a disciplina de Análise e Projeto de Algoritmos. A ideia central: o jogador é o
          processador. Cada ação — abrir uma gaveta, pesar duas caixas, escolher uma tarefa, girar uma alavanca — é uma operação elementar de um
          algoritmo e consome um recurso limitado. Os orçamentos vêm da própria análise assintótica, e um adversário (o Duende do Pior Caso) garante que
          eles são necessários, não sorte.
        </p>
        <h3>Conteúdos e mecânicas</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Oficina</th>
              <th>Conteúdo</th>
              <th>Conceitos</th>
            </tr>
          </thead>
          <tbody>
            {PHASES.map((p) => (
              <tr key={p.id}>
                <td>
                  {p.index}. {p.title}
                </td>
                <td>{p.topic}</td>
                <td>{p.concepts.join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3>Como o jogo ensina</h3>
        <ul>
          <li>
            <b>Aprender fazendo:</b> o jogador executa os algoritmos com as próprias mãos e sente o custo de cada estratégia.
          </li>
          <li>
            <b>Prever, observar, explicar:</b> antes de ligar a máquina, o jogador prevê o resultado; depois compara e lê a explicação.
          </li>
          <li>
            <b>Pior caso concreto:</b> o adversário responde sempre de forma consistente, mas escolhe a resposta mais desfavorável — exatamente como
            nas provas de limite inferior.
          </li>
          <li>
            <b>Feedback imediato e relatório:</b> cada ação tem resposta visual; cada encomenda termina com "o que aconteceu", "por quê" e o conceito
            formal.
          </li>
          <li>
            <b>Erro como parte do processo:</b> derrotas mostram o contraexemplo e permitem tentar de novo.
          </li>
        </ul>
        <h3>Correção acadêmica</h3>
        <p>
          Todos os números do jogo — orçamentos, ótimos, contraexemplos, soluções únicas — são verificados por testes automatizados. O verificador do
          Tribunal decide "para todo n ≥ n₀" com aritmética exata, inclusive além da janela do gráfico.
        </p>
        <h3>Créditos</h3>
        {TEAM.length > 0 && (
          <p>
            <b>Equipe:</b> {listPt(TEAM)}.
          </p>
        )}
        <p>
          Projeto acadêmico da disciplina de {COURSE}, desenvolvido com React, TypeScript e Vite. Fontes Fraunces, IBM Plex Sans, IBM Plex Mono e Source Serif 4 (licença SIL
          OFL 1.1). Epígrafe: Charles Babbage, <i>Passages from the Life of a Philosopher</i> (1864), em tradução livre.
        </p>
      </article>
    </main>
  )
}
