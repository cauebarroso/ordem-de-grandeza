import { useMemo, useState } from 'react'
import { play } from '../../app/sound'
import { useLater } from '../../app/useTicker'
import { Speech } from '../../components/Characters'
import { Gauge } from '../../components/Gauge'
import { Icon } from '../../components/Icon'
import { Bench, Debrief, Feedback, LevelLayout, Objective, type Message } from '../../components/Layout'
import type { Gears, LevelProps } from '../../game/types'
import { fmtDec } from '../../lib/format'
import { ceilLog2 } from '../../lib/math'
import { binaryInit, binaryProbe, linearInit, linearProbe, simulateLinearAverage, type BinaryState, type LinearState } from './adversaries'
import type { DrawerSearchLevel } from './levels'

const TAUNTS_SORTED = [
  'Hehe. Não está aí. Mas eu digo de que lado está — está nas regras.',
  'Escolhi o lado maior. Sempre escolho o lado maior.',
  'Nada pessoal: é só o pior caso.',
  'Ainda não! O intervalo encolheu… mas eu ainda tenho onde me esconder.',
]
const TAUNTS_UNSORTED = [
  'Não está aqui! Tente outra.',
  'Também não. Que azar o seu… ou que sorte a minha.',
  'Sem ordem, cada gaveta só diz algo sobre ela mesma. Hehe.',
  'Continue abrindo. Eu guardo a última para o final.',
]

function Histogram({ data, n }: { data: number[]; n: number }) {
  const max = Math.max(...data)
  const W = 520
  const H = 150
  const bw = (W - 40) / n
  return (
    <svg viewBox={`0 0 ${W} ${H + 30}`} className="histo" role="img" aria-label="Distribuição do número de aberturas em 1000 buscas simuladas">
      {data.map((v, k) => {
        const h = (v / max) * H
        return (
          <g key={k}>
            <rect x={30 + k * bw + 2} y={H - h + 4} width={bw - 4} height={h} rx="3" className="histo__bar" />
            <text x={30 + k * bw + bw / 2} y={H + 22} textAnchor="middle" className="histo__tick">
              {k + 1}
            </text>
          </g>
        )
      })}
      <line x1="30" x2={W - 10} y1={H + 4} y2={H + 4} stroke="#1f2430" />
    </svg>
  )
}

export function DrawerSearchLevelView({ level, onFinish }: LevelProps<DrawerSearchLevel>) {
  const sorted = level.mode === 'sorted'
  const [lin, setLin] = useState<LinearState>(() => linearInit(level.n, level.seed))
  const [bin, setBin] = useState<BinaryState>(() => binaryInit(level.n, level.seed))
  const [prediction, setPrediction] = useState<number | null>(level.predict ? null : -1)
  const [predInput, setPredInput] = useState('')
  const [typed, setTyped] = useState('')
  const [msg, setMsg] = useState<Message | null>(null)
  const [taunt, setTaunt] = useState<string | null>(null)
  const [over, setOver] = useState(false)
  const later = useLater()

  const target = sorted ? bin.target : lin.target
  const probes = sorted ? bin.probes : lin.probes
  const revealed = sorted ? bin.revealed : lin.revealed
  const found = sorted ? bin.found : lin.found
  const optimal = level.optimal

  const layout = level.n <= 12 ? 'big' : level.n <= 40 ? 'row' : 'grid'

  const finishSorted = (s: BinaryState) => {
    const success = s.found !== null
    const p = s.probes
    const gears: Gears = !success ? 0 : p <= optimal ? 3 : p <= optimal + 1 ? 2 : 1
    const wasted = s.history.filter((h) => h.wasted).length
    onFinish({
      success,
      gears,
      headline: success ? (p <= optimal ? 'Busca perfeita!' : 'Ficha encontrada') : 'A lamparina apagou',
      stats: [
        { label: 'Suas aberturas', value: String(p), tone: p <= optimal ? 'good' : 'neutral' },
        { label: 'Ótimo garantido', value: String(optimal) },
        { label: 'Busca linear (pior)', value: String(level.n) },
        { label: 'Desperdícios', value: String(wasted), tone: wasted ? 'bad' : 'good' },
      ],
      debrief: (
        <Debrief
          happened={
            <>
              <p>
                {success
                  ? `Você encontrou a ficha ${target} na gaveta ${s.found! + 1} com ${p} aberturas.`
                  : `O orçamento de ${level.budget} aberturas acabou e ainda restavam ${s.hi - s.lo + 1} gavetas possíveis.`}
              </p>
              <ol className="trail">
                {s.history.map((h, k) => (
                  <li key={k} className={h.wasted ? 'bad' : ''}>
                    Gaveta {h.p + 1}: ficha {h.value}{' '}
                    {h.verdict === 'found' ? '— é ela!' : h.verdict === 'less' ? '< procurada → direita' : '> procurada → esquerda'}
                    {h.wasted ? ' (já descartada: desperdício)' : ` · restaram ${Math.max(0, h.hi - h.lo + 1)} possíveis`}
                  </li>
                ))}
              </ol>
            </>
          }
          why={
            <p>
              O Duende sempre deixa a maior parte. Abrindo o meio exato do intervalo, ele só consegue manter ⌊k/2⌋ gavetas possíveis:{' '}
              {[level.n, ...Array.from({ length: optimal - 1 }, (_, k) => Math.floor(level.n / 2 ** (k + 1)))].join(' → ')}; a última abertura
              encontra a ficha. Por isso bastam <b>⌈log₂(n + 1)⌉ = {ceilLog2(level.n + 1)}</b> aberturas — e, contra o Duende, nenhuma estratégia
              consegue menos: cada abertura, no máximo, divide as possibilidades ao meio. Varrer uma a uma custaria até {level.n}.
            </p>
          }
          concept={
            <>
              <p>
                Busca binária: T(n) = T(⌊n/2⌋) + 1, ou seja, <span className="math">Θ(log n)</span> comparações no pior caso, contra{' '}
                <span className="math">Θ(n)</span> da busca linear. Ela exige dados <b>ordenados</b>.
              </p>
              <pre className="code" style={{ marginTop: 8 }}>
                {'ini ← 1; fim ← n\nenquanto ini ≤ fim\n    meio ← ⌊(ini + fim)/2⌋\n    se A[meio] = x então devolva meio\n    senão se A[meio] < x então ini ← meio + 1\n    senão fim ← meio − 1\ndevolva "ausente"'}
              </pre>
            </>
          }
        />
      ),
    })
  }

  const finishUnsorted = (s: LinearState) => {
    const sim = simulateLinearAverage(level.n, 1000, level.seed + 77)
    const right = prediction === level.n
    onFinish({
      success: true,
      gears: right ? 3 : 2,
      headline: 'O Duende guardou a última gaveta',
      stats: [
        { label: 'Aberturas', value: String(s.probes) },
        { label: 'Sua previsão', value: String(prediction), tone: right ? 'good' : 'bad' },
        { label: 'Média simulada', value: fmtDec(sim.mean, 2) },
        { label: 'Média teórica', value: fmtDec(sim.expected, 1) },
      ],
      debrief: (
        <Debrief
          happened={
            <p>
              Você precisou abrir as {level.n} gavetas: o Duende respondeu "não está aqui" enquanto havia outra gaveta fechada. Sem ordem nos
              dados, abrir uma gaveta só descarta aquela gaveta.
            </p>
          }
          why={<p>Contra um adversário, qualquer estratégia de busca em dados sem ordem precisa de n comparações no pior caso.</p>}
          extra={
            <section>
              <h4>E sem o Duende? 1000 buscas com a ficha em posição aleatória</h4>
              <Histogram data={sim.histogram} n={level.n} />
              <p className="muted" style={{ fontSize: 14 }}>
                Varrendo da esquerda para a direita: melhor caso 1 abertura, pior caso {level.n}, média observada {fmtDec(sim.mean, 2)} — a teoria
                diz (n + 1)/2 = {fmtDec(sim.expected, 1)}.
              </p>
            </section>
          }
          concept={
            <p>
              Busca linear: melhor caso <span className="math">Θ(1)</span>, pior caso <span className="math">Θ(n)</span>, caso médio (n + 1)/2 ∈{' '}
              <span className="math">Θ(n)</span>. O, Ω e Θ descrevem funções; "pior caso" e "caso médio" dizem QUAL função de custo está sendo
              analisada.
            </p>
          }
        />
      ),
    })
  }

  const open = (p: number) => {
    if (over || prediction === null || found !== null || p in revealed || p < 0 || p >= level.n) return
    play('open')
    if (sorted) {
      const s = binaryProbe(bin, p)
      setBin(s)
      const h = s.history[s.history.length - 1]
      if (s.found !== null) {
        play('good')
        setMsg({ tone: 'good', text: `Gaveta ${p + 1}: ficha ${h.value}. Encontrada!` })
        setTaunt(s.probes <= optimal ? 'Grrr… dividiu ao meio todas as vezes. Não tive onde me esconder.' : 'Achou… mas gastou mais do que precisava. Hehe.')
        setOver(true)
        later(() => finishSorted(s), 900)
        return
      }
      setMsg({
        tone: h.wasted ? 'bad' : 'info',
        text: h.wasted ? (
          <>
            Gaveta {p + 1} já estava descartada (ficha {h.value}). Comparação desperdiçada!
          </>
        ) : (
          <>
            Gaveta {p + 1}: ficha <b>{h.value}</b> {h.verdict === 'less' ? '<' : '>'} {target} → a procurada está à{' '}
            <b>{h.verdict === 'less' ? 'direita' : 'esquerda'}</b>.
          </>
        ),
      })
      setTaunt(TAUNTS_SORTED[(s.probes - 1) % TAUNTS_SORTED.length])
      if (s.probes >= level.budget) {
        setOver(true)
        play('bad')
        later(() => finishSorted(s), 900)
      }
    } else {
      const s = linearProbe(lin, p)
      setLin(s)
      if (s.found !== null) {
        play('good')
        setMsg({ tone: 'good', text: `Gaveta ${p + 1}: ficha ${s.target}. Finalmente!` })
        setTaunt('Eu disse que guardaria a última para o final. Hehe!')
        setOver(true)
        later(() => finishUnsorted(s), 900)
      } else {
        setMsg({ tone: 'info', text: `Gaveta ${p + 1}: ficha ${s.revealed[p]}. Não é ela.` })
        setTaunt(TAUNTS_UNSORTED[(s.probes - 1) % TAUNTS_UNSORTED.length])
      }
    }
  }

  const openTyped = () => {
    const k = Number(typed)
    if (Number.isInteger(k) && k >= 1 && k <= level.n) open(k - 1)
    setTyped('')
  }

  const status = (p: number): 'closed' | 'out' | 'less' | 'greater' | 'found' | 'decoy' => {
    if (found === p) return 'found'
    if (p in revealed) {
      if (!sorted) return 'decoy'
      return revealed[p] < target ? 'less' : 'greater'
    }
    if (sorted && (p < bin.lo || p > bin.hi)) return 'out'
    return 'closed'
  }

  const drawers = useMemo(() => Array.from({ length: level.n }, (_, p) => p), [level.n])
  const possible = sorted ? Math.max(0, bin.hi - bin.lo + 1) : level.n - Object.keys(revealed).length

  const stage = (
    <>
      <div className="target-card panel">
        <div>
          <span className="eyebrow">Procurando a ficha</span>
          <div className="target-card__num" data-testid="target">
            nº {target}
          </div>
        </div>
        <div className="target-card__chips">
          <span className="chip">{level.n} gavetas</span>
          <span className={`chip ${sorted ? 'chip--good' : 'chip--bad'}`}>{sorted ? 'em ordem crescente' : 'sem ordem'}</span>
          {sorted && (
            <span className="chip chip--info" data-testid="interval">
              possíveis: {possible === 0 ? '—' : `${bin.lo + 1} a ${bin.hi + 1}`} ({possible})
            </span>
          )}
        </div>
      </div>
      <Bench label={sorted ? 'Arquivo ordenado' : 'Arquivo bagunçado'}>
        <div className={`cabinet cabinet--${layout}`} style={layout === 'row' ? { gridTemplateColumns: `repeat(${level.n}, minmax(0, 1fr))` } : undefined}>
          {drawers.map((p) => {
            const st = status(p)
            const value = revealed[p]
            return (
              <button
                key={p}
                className={`drawer drawer--${st}`}
                onClick={() => open(p)}
                disabled={over || prediction === null || st !== 'closed' && st !== 'out'}
                title={`Gaveta ${p + 1}${value !== undefined ? `: ficha ${value}` : ''}`}
                aria-label={`Gaveta ${p + 1}${value !== undefined ? `, ficha ${value}` : ', fechada'}${st === 'out' ? ', já descartada' : ''}`}
                data-testid={`drawer-${p + 1}`}
              >
                <span className="drawer__num">{p + 1}</span>
                {value !== undefined ? <span className="drawer__card">{value}</span> : <span className="drawer__handle" aria-hidden />}
              </button>
            )
          })}
        </div>
        {sorted && <p className="cabinet__hint muted">Valores crescem da esquerda para a direita{layout === 'grid' ? ', linha por linha' : ''}.</p>}
      </Bench>
    </>
  )

  const side = (
    <>
      <Objective text={level.objective} />
      {prediction === null ? (
        <div className="panel" data-testid="predict-panel">
          <span className="eyebrow">Antes de começar</span>
          <p style={{ fontWeight: 600, margin: '4px 0 8px' }}>No pior caso, quantas gavetas você vai precisar abrir para achar a ficha?</p>
          <div className="btn-row" style={{ flexWrap: 'nowrap' }}>
            <input
              className="input"
              inputMode="numeric"
              value={predInput}
              onChange={(e) => setPredInput(e.target.value.replace(/\D/g, ''))}
              onKeyDown={(e) => e.key === 'Enter' && predInput && setPrediction(Number(predInput))}
              data-testid="worst-input"
            />
            <button className="btn btn--primary" disabled={!predInput} onClick={() => setPrediction(Number(predInput))} data-testid="worst-submit">
              Prever
            </button>
          </div>
        </div>
      ) : (
        <div className="panel">
          <Gauge label="Comparações" used={probes} budget={level.budget} target={sorted ? optimal : undefined} note={sorted ? `Ótimo garantido: ${optimal}` : undefined} />
          {sorted && level.n > 40 && (
            <div className="btn-row" style={{ marginTop: 10, flexWrap: 'nowrap' }}>
              <input
                className="input"
                inputMode="numeric"
                placeholder="nº da gaveta"
                value={typed}
                disabled={over}
                onChange={(e) => setTyped(e.target.value.replace(/\D/g, ''))}
                onKeyDown={(e) => e.key === 'Enter' && openTyped()}
                data-testid="drawer-input"
              />
              <button className="btn" onClick={openTyped} disabled={over || !typed}>
                <Icon name="drawers" size={18} /> Abrir
              </button>
            </div>
          )}
        </div>
      )}
      {taunt && <Speech who="duende" compact>{taunt}</Speech>}
      <Feedback msg={msg} />
    </>
  )

  return <LevelLayout stage={stage} side={side} />
}
