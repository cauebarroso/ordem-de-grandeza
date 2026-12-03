import { useState } from 'react'
import { play } from '../../app/sound'
import { useLater } from '../../app/useTicker'
import { Icon } from '../../components/Icon'
import { Bench, Debrief, Feedback, LevelLayout, Objective, type Message } from '../../components/Layout'
import type { Gears, LevelProps } from '../../game/types'
import { changeTable, describeCoins, greedyChange, optimalChange, sumOf } from './coins'
import type { CoinChangeLevel } from './levels'

interface RoundResult {
  amount: number
  given: number[]
  optimal: number[]
  greedy: number[]
}

function DpTable({ coins, amount }: { coins: number[]; amount: number }) {
  const t = changeTable(coins, amount)
  return (
    <div className="dp" role="table" aria-label={`Tabela de programação dinâmica para ${amount}`}>
      {t.min.map((m, v) => (
        <div key={v} className={`dp__cell${v === amount ? ' dp__cell--goal' : ''}`} role="cell">
          <span className="dp__v">{v}</span>
          <span className="dp__m">{m}</span>
        </div>
      ))}
    </div>
  )
}

export function CoinChangeLevelView({ level, onFinish }: LevelProps<CoinChangeLevel>) {
  const [round, setRound] = useState(0)
  const [tray, setTray] = useState<number[]>([])
  const [results, setResults] = useState<RoundResult[]>([])
  const [msg, setMsg] = useState<Message | null>(null)
  const later = useLater()

  const amount = level.amounts[round]
  const total = sumOf(tray)
  const delivered = results.length > round
  const last = round === level.amounts.length - 1

  const add = (c: number) => {
    if (delivered) return
    if (total + c > amount) {
      setMsg({ tone: 'brass', text: `Com ${c} o troco passaria de ${amount}.` })
      play('bad')
      return
    }
    setTray((t) => [...t, c].sort((a, b) => b - a))
    setMsg(null)
    play('coin')
  }

  const removeAt = (k: number) => {
    if (delivered) return
    setTray((t) => t.filter((_, i) => i !== k))
    play('clack')
  }

  const deliver = () => {
    if (total !== amount || delivered) return
    const optimal = optimalChange(level.coins, amount)
    const greedy = greedyChange(level.coins, amount)
    const r: RoundResult = { amount, given: tray, optimal, greedy }
    setResults((rs) => [...rs, r])
    if (tray.length === optimal.length) {
      play('good')
      setMsg({ tone: 'good', text: `Troco ótimo: ${tray.length} moeda${tray.length === 1 ? '' : 's'} (${describeCoins(tray)}).` })
    } else {
      play('bad')
      setMsg({
        tone: 'bad',
        text: (
          <>
            Troco <b>válido</b>, mas não ótimo: você usou {tray.length} moedas ({describeCoins(tray)}). Dava com <b>{optimal.length}</b>:{' '}
            {describeCoins(optimal)}.
          </>
        ),
      })
    }
  }

  const next = () => {
    setRound((r) => r + 1)
    setTray([])
    setMsg(null)
  }

  const finish = () => {
    const good = results.filter((r) => r.given.length === r.optimal.length).length
    const gears = Math.max(1, good) as Gears
    const greedyFails = results.filter((r) => r.greedy.length > r.optimal.length)
    const showDp = greedyFails[0]?.amount ?? results[results.length - 1].amount
    later(
      () =>
        onFinish({
          success: true,
          gears,
          headline: good === results.length ? 'Troco sempre ótimo!' : 'Troco entregue',
          stats: [
            { label: 'Atendimentos ótimos', value: `${good} de ${results.length}`, tone: good === results.length ? 'good' : 'neutral' },
            { label: 'Onde o guloso falha', value: greedyFails.length ? greedyFails.map((r) => r.amount).join(', ') : 'nenhum' },
          ],
          debrief: (
            <Debrief
              happened={
                <table className="table">
                  <thead>
                    <tr>
                      <th className="num">Troco</th>
                      <th>Você</th>
                      <th>Guloso (maior moeda primeiro)</th>
                      <th>Ótimo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((r) => (
                      <tr key={r.amount} className={r.given.length === r.optimal.length ? 'row--ok' : 'row--bad'}>
                        <td className="num">{r.amount}</td>
                        <td>
                          {r.given.length} · {describeCoins(r.given)}
                        </td>
                        <td>
                          {r.greedy.length} · {describeCoins(r.greedy)}
                        </td>
                        <td>
                          {r.optimal.length} · {describeCoins(r.optimal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              }
              why={
                greedyFails.length === 0 ? (
                  <p>
                    Com as moedas {level.coins.join(', ')}, a estratégia gulosa — sempre a maior moeda que cabe — dá o menor número de moedas para
                    qualquer valor (o sistema é <b>canônico</b>). Mas isso é uma propriedade deste sistema de moedas, não da estratégia: a próxima
                    encomenda mostra outro sistema.
                  </p>
                ) : (
                  <p>
                    Com as moedas {level.coins.join(', ')}, a escolha gulosa pode estragar o resto: pegar 10 para {greedyFails[0].amount} deixa{' '}
                    {greedyFails[0].amount - 10}, que só sai com muitas moedas pequenas. A solução gulosa é <b>válida</b>, mas não <b>ótima</b>. Para
                    garantir o ótimo, considera-se toda moeda possível em cada etapa — programação dinâmica.
                  </p>
                )
              }
              extra={
                <section>
                  <h4>Como o jogo calcula o mínimo: tabela M[v] para v = 0…{showDp}</h4>
                  <DpTable coins={level.coins} amount={showDp} />
                  <p className="muted" style={{ fontSize: 13.5, marginTop: 6 }}>
                    M[0] = 0 e M[v] = 1 + min{'{'} M[v − m] : moeda m ≤ v {'}'}. Custo Θ(v·k) para k tipos de moeda.
                  </p>
                </section>
              }
              concept={
                <p>
                  Um algoritmo guloso faz escolhas locais irrevogáveis. Ele só é ótimo se o problema tiver a <b>propriedade da escolha gulosa</b>{' '}
                  (alguma solução ótima contém a escolha gulosa) e <b>subestrutura ótima</b>. Solução válida ≠ solução ótima.
                </p>
              }
            />
          ),
        }),
      200,
    )
  }

  const stage = (
    <>
      <div className="customer panel">
        <div>
          <span className="eyebrow">
            Cliente {round + 1} de {level.amounts.length} · {level.customers[round]}
          </span>
          <div className="customer__amount" data-testid="amount">
            Troco: {amount} <small>{level.currency}</small>
          </div>
        </div>
        <div className="rounds">
          {level.amounts.map((a, k) => {
            const r = results[k]
            const cls = !r ? (k === round ? 'cur' : '') : r.given.length === r.optimal.length ? 'ok' : 'bad'
            return (
              <span key={k} className={`rounds__dot rounds__dot--${cls}`} title={`Cliente ${k + 1}: ${a}`}>
                {r ? (r.given.length === r.optimal.length ? <Icon name="check" size={14} /> : <Icon name="cross" size={14} />) : k + 1}
              </span>
            )
          })}
        </div>
      </div>
      <Bench label="Balcão">
        <div className="tray" data-testid="tray">
          {tray.length === 0 && <span className="muted">Clique nas moedas abaixo para montar o troco.</span>}
          {tray.map((c, k) => (
            <button key={`${c}-${k}`} className="tray__coin" onClick={() => removeAt(k)} disabled={delivered} aria-label={`Devolver moeda de ${c}`}>
              {c}
            </button>
          ))}
        </div>
        <div className="tray__sum">
          <span>
            No balcão: <b data-testid="tray-sum">{total}</b> / {amount} {level.currency}
          </span>
          <span>
            {tray.length} moeda{tray.length === 1 ? '' : 's'}
          </span>
        </div>
      </Bench>
      <Bench label={`Gaveta de moedas (${level.currency})`}>
        <div className="purse">
          {level.coins
            .slice()
            .sort((a, b) => b - a)
            .map((c) => (
              <button key={c} className="purse__coin" onClick={() => add(c)} disabled={delivered} data-testid={`coin-value-${c}`}>
                <span>{c}</span>
              </button>
            ))}
        </div>
      </Bench>
    </>
  )

  const side = (
    <>
      <Objective text={level.objective} />
      <div className="panel" style={{ display: 'grid', gap: 10 }}>
        {!delivered ? (
          <>
            <button className="btn btn--primary btn--block" onClick={deliver} disabled={total !== amount} data-testid="deliver">
              <Icon name="coins" size={18} /> Entregar troco
            </button>
            <button className="btn btn--small" onClick={() => setTray([])} disabled={tray.length === 0}>
              Limpar balcão
            </button>
          </>
        ) : last ? (
          <button className="btn btn--good btn--block" onClick={finish} data-testid="coins-finish">
            <Icon name="check" size={18} /> Fechar o guichê
          </button>
        ) : (
          <button className="btn btn--primary btn--block" onClick={next} data-testid="next-customer">
            Próximo cliente <Icon name="next" size={18} />
          </button>
        )}
      </div>
      <Feedback msg={msg} />
    </>
  )

  return <LevelLayout stage={stage} side={side} />
}
