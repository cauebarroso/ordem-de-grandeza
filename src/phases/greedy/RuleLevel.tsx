import { useState } from 'react'
import { play } from '../../app/sound'
import { useLater, useTicker } from '../../app/useTicker'
import { Speech } from '../../components/Characters'
import { Icon } from '../../components/Icon'
import { Bench, Debrief, Feedback, LevelLayout, Objective, type Message } from '../../components/Layout'
import type { Gears, LevelProps } from '../../game/types'
import type { RuleLevel } from './levels'
import { bruteForceOptimum, RULES, runRule, type RuleId, type RuleStep } from './scheduling'
import { Timeline, type JobState } from './Timeline'

interface DayResult {
  rule: RuleId
  day: number
  got: number
  best: number
}

export function RuleLevelView({ level, onFinish }: LevelProps<RuleLevel>) {
  const [rule, setRule] = useState<RuleId | null>(null)
  const [tried, setTried] = useState<RuleId[]>([])
  const [fallen, setFallen] = useState<Partial<Record<RuleId, DayResult>>>({})
  const [day, setDay] = useState(0)
  const [steps, setSteps] = useState<RuleStep[]>([])
  const [shown, setShown] = useState(0)
  const [results, setResults] = useState<DayResult[]>([])
  const [msg, setMsg] = useState<Message | null>(null)
  const [taunt, setTaunt] = useState<string>('Preparei três dias especiais para a sua regra. Basta UM dia ruim para ela cair. Hehehe.')
  const [won, setWon] = useState(false)
  const ticker = useTicker()
  const later = useLater()

  const current = level.days[day]
  const testing = ticker.running

  const states: Record<string, JobState> = {}
  const notes: Record<string, string> = {}
  steps.slice(0, shown).forEach((s, k) => {
    states[s.job.id] = k === shown - 1 && testing ? 'current' : 'taken'
    notes[s.job.id] = s.criterion
    for (const d of s.discarded) states[d.id] = 'discarded'
  })

  const finish = (rulesTried: RuleId[]) => {
    setWon(true)
    const n = rulesTried.length
    const gears: Gears = n === 1 ? 3 : n === 2 ? 2 : 1
    later(
      () =>
        onFinish({
          success: true,
          gears,
          headline: 'A regra resistiu ao Duende!',
          stats: [
            { label: 'Regras testadas', value: String(n), tone: n === 1 ? 'good' : 'neutral' },
            { label: 'Dias vencidos', value: `${level.days.length} de ${level.days.length}` },
          ],
          debrief: (
            <Debrief
              happened={
                <>
                  <p>"Termina mais cedo" montou agendas ótimas nos {level.days.length} dias do Duende.</p>
                  {Object.entries(fallen).length > 0 && (
                    <ul style={{ margin: '6px 0 0', paddingLeft: 20 }}>
                      {Object.entries(fallen).map(([r, res]) => (
                        <li key={r}>
                          "{RULES.find((x) => x.id === r)!.name}" caiu no {level.days[res!.day].title}: {res!.got} pedido(s), quando cabiam {res!.best}.
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              }
              why={
                <>
                  <p>
                    <b>Argumento de troca.</b> Seja g a tarefa que termina primeiro e O uma agenda ótima cuja primeira tarefa é o₁. Como g termina
                    no máximo quando o₁ termina, trocar o₁ por g não cria conflito: a agenda continua válida e com o mesmo tamanho. Logo, existe
                    agenda ótima que começa por g. Repetindo o argumento no restante do dia, a regra gulosa é ótima — para QUALQUER dia, não só para os
                    três testados.
                  </p>
                  <p style={{ marginTop: 6 }}>
                    Atenção: passar em testes não prova correção; um contraexemplo derruba uma regra, mas só uma demonstração a confirma.
                  </p>
                </>
              }
              concept={
                <p>
                  Guloso "termina mais cedo": ordene por término (Θ(n log n)) e percorra uma vez escolhendo o que for compatível (Θ(n)). Total:{' '}
                  <span className="math">Θ(n log n)</span>, ótimo para seleção de intervalos.
                </p>
              }
            />
          ),
        }),
      900,
    )
  }

  const testDay = (r: RuleId, d: number, rulesTried: RuleId[], prev: DayResult[]) => {
    const dd = level.days[d]
    const res = runRule(r, dd.jobs)
    setDay(d)
    setSteps(res.steps)
    setShown(0)
    ticker.run(
      res.steps.length,
      650,
      (k) => {
        setShown(k + 1)
        play('clack')
      },
      () => {
        setShown(res.steps.length)
        const best = bruteForceOptimum(dd.jobs)
        const result: DayResult = { rule: r, day: d, got: res.chosen.length, best }
        const all = [...prev, result]
        setResults(all)
        if (result.got < best) {
          play('bad')
          setFallen((f) => ({ ...f, [r]: result }))
          const opt = runRule('earliest-finish', dd.jobs).chosen
          setMsg({
            tone: 'bad',
            text: (
              <>
                {dd.title}: a regra atendeu <b>{result.got}</b> pedido(s), mas cabiam <b>{best}</b> — por exemplo{' '}
                {opt.map((j) => `${j.id} (${j.start}–${j.end}h)`).join(', ')}. Contraexemplo encontrado: a regra caiu.
              </>
            ),
          })
          setTaunt('HAH! Um único dia ruim e sua regra já era. Escolha outra… se tiver coragem.')
          setRule(null)
        } else if (d + 1 < level.days.length) {
          play('good')
          setMsg({ tone: 'good', text: `${dd.title}: ${result.got} pedidos — o máximo possível. Próximo dia…` })
          setTaunt(d === 0 ? 'Sorte de principiante. O próximo dia é mais traiçoeiro.' : 'Hmm… resistiu de novo. Mas o último dia é o meu preferido.')
          later(() => testDay(r, d + 1, rulesTried, all), 1400)
        } else {
          play('good')
          setMsg({ tone: 'good', text: `${dd.title}: ${result.got} pedidos — o máximo. A regra venceu todos os dias!` })
          setTaunt('Impossível… nenhum dia que eu invento derruba essa regra. Será que existe uma prova?')
          finish(rulesTried)
        }
      },
    )
  }

  const start = () => {
    if (!rule || testing || won) return
    const rulesTried = tried.includes(rule) ? tried : [...tried, rule]
    setTried(rulesTried)
    setMsg(null)
    setResults([])
    testDay(rule, 0, rulesTried, [])
  }

  const stage = (
    <>
      <Bench label="Regras gulosas">
        <div className="rules" role="radiogroup" aria-label="Regra gulosa">
          {RULES.map((r) => {
            const down = fallen[r.id]
            return (
              <button
                key={r.id}
                role="radio"
                aria-checked={rule === r.id}
                className={`rule${rule === r.id ? ' rule--on' : ''}${down ? ' rule--down' : ''}`}
                onClick={() => !down && !testing && !won && setRule(r.id)}
                disabled={Boolean(down) || testing || won}
                data-testid={`rule-${r.id}`}
              >
                <strong>{r.name}</strong>
                <span>{r.description}</span>
                {down && (
                  <em>
                    <Icon name="cross" size={14} /> caiu no {level.days[down.day].title}
                  </em>
                )}
              </button>
            )
          })}
        </div>
      </Bench>
      <Bench label={`${current.title} do Duende (${current.dayStart}h–${current.dayEnd}h)`}>
        <Timeline jobs={current.jobs} dayStart={current.dayStart} dayEnd={current.dayEnd} states={states} note={notes} />
      </Bench>
    </>
  )

  const side = (
    <>
      <Objective text={level.objective} />
      <div className="panel" style={{ display: 'grid', gap: 10 }}>
        <div className="days">
          {level.days.map((d, k) => {
            const r = results.find((x) => x.day === k)
            const cls = !r ? (k === day && testing ? 'cur' : '') : r.got < r.best ? 'bad' : 'ok'
            return (
              <span key={k} className={`days__item days__item--${cls}`}>
                {d.title}
                {r && (r.got < r.best ? <Icon name="cross" size={14} /> : <Icon name="check" size={14} />)}
              </span>
            )
          })}
        </div>
        <button className="btn btn--primary btn--block" onClick={start} disabled={!rule || testing || won} data-testid="test-rule">
          <Icon name="play" size={18} /> {rule ? `Testar "${RULES.find((r) => r.id === rule)!.name}"` : 'Escolha uma regra'}
        </button>
        {testing && (
          <button className="btn btn--small" onClick={ticker.skip}>
            Pular animação
          </button>
        )}
      </div>
      <Speech who="duende" compact>
        {taunt}
      </Speech>
      <Feedback msg={msg} />
    </>
  )

  return <LevelLayout stage={stage} side={side} />
}
