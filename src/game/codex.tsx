import type { ReactNode } from 'react'

export interface CodexEntry {
  id: string
  title: string
  /** Oficina que desbloqueia a página (undefined = sempre aberta). */
  phaseId?: string
  body: ReactNode
}

const M = ({ children }: { children: ReactNode }) => <span className="math">{children}</span>

export const CODEX: CodexEntry[] = [
  {
    id: 'como-jogar',
    title: 'Como jogar',
    body: (
      <>
        <p>
          Você é aprendiz na oficina da Grande Máquina. Cada <b>encomenda</b> é um desafio em que suas ações são as operações de um algoritmo: abrir
          uma gaveta, pesar caixas, girar alavancas. As operações gastam vapor, e o orçamento vem da análise do algoritmo.
        </p>
        <h3>Regras gerais</h3>
        <ul>
          <li>Leia a ordem de serviço (objetivo, regras e como ganhar engrenagens). Ela pode ser reaberta no botão "Regras".</li>
          <li>Engrenagens (0 a 3) medem eficiência. O melhor resultado de cada encomenda fica salvo.</li>
          <li>Derrota nunca é permanente: leia o relatório e tente de novo.</li>
          <li>A Dica da Mestra está sempre disponível, mas limita a tentativa a 2 engrenagens.</li>
          <li>Encomendas e oficinas abrem em sequência. Nos Ajustes, o modo apresentação abre tudo.</li>
        </ul>
        <h3>O Duende do Pior Caso</h3>
        <p>
          Em várias oficinas, um adversário responde às suas perguntas. Ele nunca mente — tudo o que mostra é consistente com alguma entrada válida
          —, mas sempre escolhe a resposta que mais atrasa você. Vencer o Duende significa ter um algoritmo eficiente para <b>qualquer</b> entrada:
          é a análise de pior caso.
        </p>
      </>
    ),
  },
  {
    id: 'lacos',
    phaseId: 'lacos',
    title: '1 · Contagem de operações',
    body: (
      <>
        <p>
          O custo <M>T(n)</M> de um trecho de código é quantas vezes a operação elementar executa, em função do tamanho da entrada n. Laços em
          sequência <b>somam</b>; laços aninhados exigem somar, para cada volta externa, as voltas internas.
        </p>
        <table className="table">
          <thead>
            <tr>
              <th>Código</th>
              <th>Batidas</th>
              <th>Classe</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="mono">para i ← 1 até n</td>
              <td>
                <M>n</M>
              </td>
              <td>
                <M>Θ(n)</M>
              </td>
            </tr>
            <tr>
              <td className="mono">para i ← 1 até n; para j ← 1 até n</td>
              <td>
                <M>n²</M>
              </td>
              <td>
                <M>Θ(n²)</M>
              </td>
            </tr>
            <tr>
              <td className="mono">para i ← 1 até n; para j ← i+1 até n</td>
              <td>
                <M>n(n−1)/2</M>
              </td>
              <td>
                <M>Θ(n²)</M>
              </td>
            </tr>
            <tr>
              <td className="mono">i ← n; enquanto i ≥ 1: i ← ⌊i/2⌋</td>
              <td>
                <M>⌊log₂ n⌋ + 1</M>
              </td>
              <td>
                <M>Θ(log n)</M>
              </td>
            </tr>
            <tr>
              <td className="mono">i ← n; enquanto i ≥ 1: (para j ← 1 até i); i ← ⌊i/2⌋</td>
              <td>
                <M>≤ 2n</M>
              </td>
              <td>
                <M>Θ(n)</M>
              </td>
            </tr>
          </tbody>
        </table>
        <h3>Somatórios úteis</h3>
        <ul>
          <li>
            <M>1 + 2 + … + n = n(n+1)/2</M>
          </li>
          <li>
            <M>1 + 2 + 4 + … + 2ᵐ = 2ᵐ⁺¹ − 1</M> (série geométrica: a soma é dominada pelo último termo)
          </li>
          <li>
            <M>n + n/2 + n/4 + … ≤ 2n</M>
          </li>
        </ul>
        <h3>Erros comuns</h3>
        <ul>
          <li>"Dois laços aninhados = n²" — só se o interno sempre der n voltas.</li>
          <li>Esquecer a última volta de um laço que divide por 2: são ⌊log₂ n⌋ + 1 voltas, não log₂ n.</li>
          <li>Confundir a contagem exata (n(n−1)/2) com a classe (Θ(n²)): ambas importam, para fins diferentes.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'tribunal',
    phaseId: 'tribunal',
    title: '2 · Notação O, Ω e Θ',
    body: (
      <>
        <p>Para funções f, g de ℕ em ℝ≥0:</p>
        <ul>
          <li>
            <M>f ∈ O(g)</M> ⇔ existem <M>c &gt; 0</M> e <M>n₀</M> tais que <M>f(n) ≤ c·g(n)</M> para todo <M>n ≥ n₀</M>.
          </li>
          <li>
            <M>f ∈ Ω(g)</M> ⇔ existem <M>c &gt; 0</M> e <M>n₀</M> tais que <M>f(n) ≥ c·g(n)</M> para todo <M>n ≥ n₀</M>.
          </li>
          <li>
            <M>f ∈ Θ(g)</M> ⇔ existem <M>c₁, c₂ &gt; 0</M> e <M>n₀</M> tais que <M>c₁·g(n) ≤ f(n) ≤ c₂·g(n)</M> para todo <M>n ≥ n₀</M>. Ou seja,{' '}
            <M>Θ(g) = O(g) ∩ Ω(g)</M>.
          </li>
        </ul>
        <h3>Provar e refutar</h3>
        <p>
          Provar = exibir uma testemunha (c, n₀) e mostrar a desigualdade para <b>todo</b> n ≥ n₀ (um gráfico finito não basta). Refutar = mostrar
          que, para <b>qualquer</b> c e n₀, existe n ≥ n₀ que viola a desigualdade. Exemplo: n²/4 ∉ O(n), pois n²/4 &gt; c·n para n &gt; 4c.
        </p>
        <h3>Propriedades</h3>
        <ul>
          <li>Constantes multiplicativas e termos de ordem menor não mudam a classe: 2n² + 6n + 4 ∈ Θ(n²).</li>
          <li>
            Bases de logaritmo diferem por constante: <M>
              log<sub>a</sub> n = log<sub>b</sub> n / log<sub>b</sub> a
            </M>, então escreve-se só <M>Θ(log n)</M>.
          </li>
          <li>
            Hierarquia: <M>1 ≺ log n ≺ n ≺ n log n ≺ n² ≺ n³ ≺ 2ⁿ ≺ n!</M>
          </li>
          <li>"f = O(g)" é abuso de notação para f ∈ O(g).</li>
        </ul>
        <h3>Erro clássico</h3>
        <p>
          O, Ω e Θ <b>não</b> significam pior, melhor e caso médio. São limitações de funções. A ordenação por inserção, por exemplo, tem custo{' '}
          <M>Θ(n²)</M> no pior caso e <M>Θ(n)</M> no melhor caso; logo, seu custo é <M>O(n²)</M> e <M>Ω(n)</M> em qualquer caso.
        </p>
      </>
    ),
  },
  {
    id: 'arquivo',
    phaseId: 'arquivo',
    title: '3 · Busca e pior caso',
    body: (
      <>
        <h3>Busca linear</h3>
        <pre className="code">{'para i ← 1 até n\n    se A[i] = x então devolva i\ndevolva "ausente"'}</pre>
        <p>
          Melhor caso 1 comparação; pior caso n; caso médio (n+1)/2 (registro presente, posição uniforme). Pior caso <M>Θ(n)</M>. Sem ordem nos
          dados, nenhum método faz melhor no pior caso: cada abertura só descarta a própria gaveta.
        </p>
        <h3>Busca binária (dados ordenados)</h3>
        <pre className="code">{'ini ← 1; fim ← n\nenquanto ini ≤ fim\n    meio ← ⌊(ini + fim)/2⌋\n    se A[meio] = x então devolva meio\n    senão se A[meio] < x então ini ← meio + 1\n    senão fim ← meio − 1\ndevolva "ausente"'}</pre>
        <p>
          Recorrência <M>T(n) = T(⌊n/2⌋) + 1</M>: no pior caso <M>⌊log₂ n⌋ + 1</M> comparações, <M>Θ(log n)</M>.
        </p>
        <h3>Limites inferiores e o adversário</h3>
        <p>
          Um <b>argumento de adversário</b> prova que nenhum algoritmo resolve o problema com menos de k operações: o adversário responde de modo
          consistente, mas sempre mantém o maior número de possibilidades. Na busca em n posições ordenadas, cada pergunta no máximo divide as
          possibilidades ao meio, logo são necessárias <M>⌈log₂(n+1)⌉</M> comparações. Com uma balança de três resultados, são{' '}
          <M>⌈log₃ n⌉</M> pesagens para achar a moeda falsa.
        </p>
      </>
    ),
  },
  {
    id: 'balanca',
    phaseId: 'balanca',
    title: '4 · Ordenação e divisão e conquista',
    body: (
      <>
        <h3>Intercalação</h3>
        <p>
          Duas sequências ordenadas de tamanhos a e b se juntam com no máximo <M>a + b − 1</M> comparações (melhor caso: <M>min(a, b)</M>).
        </p>
        <h3>Merge sort</h3>
        <pre className="code">{'MERGE-SORT(A[1..n])\n  se n ≤ 1: devolva A\n  E ← MERGE-SORT(A[1..⌊n/2⌋])\n  D ← MERGE-SORT(A[⌊n/2⌋+1..n])\n  devolva INTERCALA(E, D)'}</pre>
        <p>
          Pior caso: <M>T(n) = T(⌈n/2⌉) + T(⌊n/2⌋) + n − 1</M>; para n potência de 2, <M>T(n) = n log₂ n − n + 1</M> (n = 8 → 17).{' '}
          <M>Θ(n log n)</M>.
        </p>
        <h3>Inserção</h3>
        <p>
          Inserir cada elemento numa sequência ordenada crescente custa, no pior caso, <M>1 + 2 + … + (n−1) = n(n−1)/2</M> comparações:{' '}
          <M>Θ(n²)</M>. No melhor caso (dados já ordenados), <M>n − 1</M>: <M>Θ(n)</M>.
        </p>
        <h3>Limite inferior</h3>
        <p>
          Qualquer ordenação baseada em comparações precisa de <M>⌈log₂ n!⌉</M> comparações no pior caso, e <M>log₂ n! ∈ Θ(n log n)</M>. O merge
          sort é assintoticamente ótimo.
        </p>
        <h3>Divisão e conquista</h3>
        <p>
          Dividir o problema em partes menores do mesmo tipo, resolvê-las recursivamente e combinar as respostas. O equilíbrio da divisão importa: a
          mesma intercalação dá <M>Θ(n log n)</M> com metades iguais e <M>Θ(n²)</M> com divisões "1 + resto". Recorrências do tipo{' '}
          <M>T(n) = a·T(n/b) + f(n)</M> são resolvidas pela árvore de recursão ou pelo Teorema Mestre.
        </p>
      </>
    ),
  },
  {
    id: 'guiche',
    phaseId: 'guiche',
    title: '5 · Algoritmos gulosos',
    body: (
      <>
        <p>
          Um algoritmo guloso constrói a solução por escolhas locais que nunca são desfeitas. É correto quando o problema tem a{' '}
          <b>propriedade da escolha gulosa</b> (existe solução ótima que contém a escolha gulosa) e <b>subestrutura ótima</b> (o resto é um
          subproblema do mesmo tipo).
        </p>
        <h3>Seleção de intervalos</h3>
        <pre className="code">{'ordene as tarefas por término\npara cada tarefa t nessa ordem\n    se t começa depois do fim da última escolhida: escolha t'}</pre>
        <p>
          Ótimo, por <b>argumento de troca</b>: a tarefa que termina primeiro pode substituir a primeira tarefa de qualquer solução ótima. Custo{' '}
          <M>Θ(n log n)</M>. As regras "começa primeiro", "mais curta" e "menos conflitos" têm contraexemplos.
        </p>
        <h3>Troco</h3>
        <p>
          "Maior moeda que cabe" é ótimo em sistemas <b>canônicos</b> como 1, 5, 10, 25, 50, 100 — mas não em todos: com 1, 7 e 10, para 14 o guloso
          usa 5 moedas e o ótimo usa 2 (7 + 7). O ótimo geral vem de programação dinâmica: <M>M[v] = 1 + min M[v − m]</M>.
        </p>
        <h3>Válido × ótimo</h3>
        <p>
          Uma solução <b>válida</b> respeita as restrições; uma solução <b>ótima</b> é válida e tem o melhor valor possível. Testes podem derrubar uma
          regra (contraexemplo), mas só uma demonstração garante que ela é sempre ótima.
        </p>
      </>
    ),
  },
  {
    id: 'cofre',
    phaseId: 'cofre',
    title: '6 · P, NP e NP-completude',
    body: (
      <>
        <ul>
          <li>
            <b>Problema de decisão:</b> resposta sim/não. Ex.: SAT — existe atribuição que torna a fórmula verdadeira?
          </li>
          <li>
            <b>P:</b> problemas resolvíveis em tempo polinomial no tamanho da entrada.
          </li>
          <li>
            <b>NP:</b> problemas cujas respostas "sim" têm um <b>certificado</b> verificável em tempo polinomial. P ⊆ NP.
          </li>
          <li>
            <b>NP-completo:</b> está em NP e todo problema de NP se reduz a ele em tempo polinomial. SAT é NP-completo (Cook, 1971; Levin, 1973).
          </li>
          <li>
            <b>P = NP?</b> Ninguém sabe. Um algoritmo polinomial para qualquer problema NP-completo resolveria todos os de NP.
          </li>
        </ul>
        <h3>Crescimento (10⁹ operações por segundo)</h3>
        <table className="table">
          <thead>
            <tr>
              <th className="num">n</th>
              <th className="num">n²</th>
              <th className="num">2ⁿ</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="num">20</td>
              <td className="num">0,4 µs</td>
              <td className="num">1 ms</td>
            </tr>
            <tr>
              <td className="num">40</td>
              <td className="num">1,6 µs</td>
              <td className="num">18 min</td>
            </tr>
            <tr>
              <td className="num">60</td>
              <td className="num">3,6 µs</td>
              <td className="num">36,5 anos</td>
            </tr>
            <tr>
              <td className="num">100</td>
              <td className="num">10 µs</td>
              <td className="num">≈ 4 × 10¹³ anos</td>
            </tr>
          </tbody>
        </table>
        <h3>Erros comuns</h3>
        <ul>
          <li>NP não significa "não polinomial": significa "polinomial não determinístico" (verificável em tempo polinomial).</li>
          <li>NP-difícil não é o mesmo que NP-completo: NP-completo = NP-difícil e pertencente a NP.</li>
          <li>Exponencial não é "impossível sempre": instâncias pequenas são fáceis, e heurísticas resolvem muitas instâncias grandes na prática.</li>
        </ul>
      </>
    ),
  },
]
