import { useMemo, useState } from 'react'
import { play } from '../../app/sound'
import { useLater } from '../../app/useTicker'
import { Speech } from '../../components/Characters'
import { Icon } from '../../components/Icon'
import { Bench, Debrief, Feedback, LevelLayout, Objective, type Message } from '../../components/Layout'
import type { Gears, LevelProps } from '../../game/types'
import { fmtDec, fmtInt } from '../../lib/format'
import { cmp, toNumber, type Rational } from '../../lib/rational'
import { evaluate } from './fn'
import { GrowthChart, type Bound } from './GrowthChart'
import { C_VALUES, type AsymptoticLevel } from './levels'
import { refutesAt, verifyWitness, type Side, type Witness } from './verify'

type Mode = 'choose' | 'prove' | 'refute'

/** Racional para exibição: decimal se for exato (0,25), fração caso contrário (1/3). */
export function fmtRat(r: Rational): string {
  let d = r.d
  while (d % 2n === 0n) d /= 2n
  while (d % 5n === 0n) d /= 5n
  return d === 1n ? fmtDec(toNumber(r), 4) : `${r.n}/${r.d}`
}

const idxOf = (r: Rational | undefined, fallback = 12) => {
  if (!r) return fallback
  const k = C_VALUES.findIndex((c) => cmp(c, r) === 0)
  return k >= 0 ? k : fallback
}

const SYMBOL: Record<AsymptoticLevel['claim'], string> = { O: 'O', Ω: 'Ω', Θ: 'Θ' }

function definition(claim: AsymptoticLevel['claim']): string {
  if (claim === 'O') return 'f(n) ∈ O(g(n)) ⇔ existem c > 0 e n₀ tais que f(n) ≤ c·g(n) para todo n ≥ n₀.'
  if (claim === 'Ω') return 'f(n) ∈ Ω(g(n)) ⇔ existem c > 0 e n₀ tais que f(n) ≥ c·g(n) para todo n ≥ n₀.'
  return 'f(n) ∈ Θ(g(n)) ⇔ existem c₁, c₂ > 0 e n₀ tais que c₁·g(n) ≤ f(n) ≤ c₂·g(n) para todo n ≥ n₀.'
}

function negation(claim: AsymptoticLevel['claim']): string {
  if (claim === 'O') return 'f(n) ∉ O(g(n)) ⇔ para todo c > 0 e todo n₀ existe n ≥ n₀ com f(n) > c·g(n).'
  if (claim === 'Ω') return 'f(n) ∉ Ω(g(n)) ⇔ para todo c > 0 e todo n₀ existe n ≥ n₀ com f(n) < c·g(n).'
  return 'f(n) ∉ Θ(g(n)) ⇔ para quaisquer c₁, c₂ > 0 e n₀ existe n ≥ n₀ com f(n) < c₁·g(n) ou f(n) > c₂·g(n).'
}

function Lever({ label, index, setIndex, disabled, testId }: { label: string; index: number; setIndex: (k: number) => void; disabled?: boolean; testId: string }) {
  return (
    <div className="lever">
      <div className="lever__head">
        <span className="lever__name math">{label}</span>
        <span className="lever__value" data-testid={`${testId}-value`}>
          {fmtRat(C_VALUES[index])}
        </span>
      </div>
      <div className="lever__row">
        <button className="btn btn--small" onClick={() => setIndex(Math.max(0, index - 1))} disabled={disabled || index === 0} aria-label={`Diminuir ${label}`}>
          −
        </button>
        <input
          type="range"
          className="slider"
          min={0}
          max={C_VALUES.length - 1}
          value={index}
          disabled={disabled}
          onChange={(e) => setIndex(Number(e.target.value))}
          aria-label={`Constante ${label}`}
          data-testid={testId}
        />
        <button
          className="btn btn--small"
          onClick={() => setIndex(Math.min(C_VALUES.length - 1, index + 1))}
          disabled={disabled || index === C_VALUES.length - 1}
          aria-label={`Aumentar ${label}`}
        >
          +
        </button>
      </div>
    </div>
  )
}

export function AsymptoticLevelView({ level, onFinish }: LevelProps<AsymptoticLevel>) {
  const correctMode: Mode = level.truth ? 'prove' : 'refute'
  const [mode, setMode] = useState<Mode>(level.allowRefute ? 'choose' : 'prove')
  const [firstChoice, setFirstChoice] = useState<Mode | null>(level.allowRefute ? null : 'prove')
  const [cIdx, setCIdx] = useState(() => idxOf(level.start.c))
  const [c1Idx, setC1Idx] = useState(() => idxOf(level.start.c1))
  const [c2Idx, setC2Idx] = useState(() => idxOf(level.start.c2))
  const [n0, setN0] = useState(level.start.n0)
  const [viewMax, setViewMax] = useState(level.viewN)
  const [mistakes, setMistakes] = useState(0)
  const [proveFails, setProveFails] = useState(0)
  const [refuteMisses, setRefuteMisses] = useState(0)
  const [marker, setMarker] = useState<{ n: number; label: string; tone: 'bad' | 'good' } | null>(null)
  const [round, setRound] = useState(0)
  const [probe, setProbe] = useState('')
  const [wins, setWins] = useState<{ w: Witness; n: number }[]>([])
  const [msg, setMsg] = useState<Message | null>(null)
  const [solved, setSolved] = useState(false)
  const later = useLater()
  const { f, g, claim } = level
  const theta = claim === 'Θ'

  const proveWitness: Witness = theta ? { c1: C_VALUES[c1Idx], c2: C_VALUES[c2Idx], n0 } : { c: C_VALUES[cIdx], n0 }
  const duendeWitness = level.rounds[Math.min(round, level.rounds.length - 1)]
  const activeWitness = mode === 'refute' ? duendeWitness : proveWitness

  const bounds: Bound[] = useMemo(() => {
    if (mode === 'choose') return []
    const w = activeWitness
    const lab = (c: Rational) => `${fmtRat(c)}·${g.label}`
    if (claim === 'O') return [{ c: w.c!, side: 'upper', label: lab(w.c!) }]
    if (claim === 'Ω') return [{ c: w.c!, side: 'lower', label: lab(w.c!) }]
    return [
      { c: w.c1!, side: 'lower', label: lab(w.c1!) },
      { c: w.c2!, side: 'upper', label: lab(w.c2!) },
    ]
  }, [mode, activeWitness, claim, g.label])

  const showAt = (n: number) => {
    if (n > viewMax) {
      const zoomed = [1, 4, 16, 64].map((z) => level.viewN * z).find((v) => v >= n * 1.15)
      setViewMax(zoomed ?? Math.ceil(n * 1.25))
    }
  }

  const choose = (m: Mode) => {
    if (firstChoice === null) setFirstChoice(m)
    setMode(m)
    setMarker(null)
    setMsg(
      m === 'refute'
        ? { tone: 'info', text: 'O Duende vai propor testemunhas. Derrube-as apontando um n ≥ n₀ onde a desigualdade falha.' }
        : { tone: 'info', text: 'Ajuste as alavancas e submeta a prova. O tribunal verifica todo n ≥ n₀.' },
    )
    play('clack')
  }

  const finish = (how: 'prove' | 'refute', extraWins = wins) => {
    setSolved(true)
    const total = mistakes + (firstChoice !== null && firstChoice !== correctMode ? 1 : 0)
    const gears: Gears = total === 0 ? 3 : total === 1 ? 2 : 1
    const w = proveWitness
    const happened =
      how === 'prove' ? (
        <p>
          Você provou a alegação com{' '}
          {theta ? (
            <>
              <span className="math">c₁ = {fmtRat(w.c1!)}</span>, <span className="math">c₂ = {fmtRat(w.c2!)}</span>
            </>
          ) : (
            <span className="math">c = {fmtRat(w.c!)}</span>
          )}{' '}
          e <span className="math">n₀ = {w.n0}</span>. O tribunal verificou todo n ≥ n₀ — não só o que cabia no gráfico.
        </p>
      ) : (
        <>
          <p>Você derrubou todas as testemunhas do Duende:</p>
          <ul style={{ margin: '6px 0 0', paddingLeft: 20 }}>
            {extraWins.map(({ w: dw, n }, k) => (
              <li key={k}>
                {theta ? `c₁ = ${fmtRat(dw.c1!)}, c₂ = ${fmtRat(dw.c2!)}` : `c = ${fmtRat(dw.c!)}`}, n₀ = {fmtInt(dw.n0)} → contraexemplo em{' '}
                <b>n = {fmtInt(n)}</b>
              </li>
            ))}
          </ul>
        </>
      )
    later(
      () =>
        onFinish({
          success: true,
          gears,
          headline: how === 'prove' ? 'Alegação provada!' : 'Alegação refutada!',
          stats: [
            { label: 'Veredito', value: level.truth ? 'verdadeira' : 'falsa' },
            { label: 'Erros', value: String(total), tone: total === 0 ? 'good' : 'bad' },
          ],
          debrief: (
            <Debrief
              happened={happened}
              why={
                <>
                  {level.generalization && <p>{level.generalization}</p>}
                  <p>{level.explanation}</p>
                </>
              }
              concept={
                <>
                  <p>{definition(claim)}</p>
                  {!level.truth && <p style={{ marginTop: 6 }}>{negation(claim)}</p>}
                </>
              }
            />
          ),
        }),
      900,
    )
  }

  const values = (n: number, c: Rational) => {
    const fv = evaluate(f, n).approx
    const bv = toNumber(c) * evaluate(g, n).approx
    return { fv: fmtDec(fv, 3), bv: fmtDec(bv, 3) }
  }

  const describe = (side: Side, w: Witness, n: number) => {
    const c = side === 'upper' ? (theta ? w.c2! : w.c!) : theta ? w.c1! : w.c!
    const { fv, bv } = values(n, c)
    return side === 'upper' ? (
      <>
        f({fmtInt(n)}) = {fv} &gt; {bv} = {fmtRat(c)}·g({fmtInt(n)})
      </>
    ) : (
      <>
        f({fmtInt(n)}) = {fv} &lt; {bv} = {fmtRat(c)}·g({fmtInt(n)})
      </>
    )
  }

  const submitProof = () => {
    if (solved) return
    if (theta && cmp(proveWitness.c1!, proveWitness.c2!) > 0) {
      setMsg({ tone: 'brass', text: 'No sanduíche, a fatia de baixo precisa ser menor: escolha c₁ ≤ c₂.' })
      return
    }
    const r = verifyWitness(claim, f, g, proveWitness, level.tail)
    if (r.ok) {
      play('good')
      setMarker(null)
      setMsg({ tone: 'good', text: 'Prova aceita! A desigualdade vale para todo n ≥ n₀.' })
      finish('prove')
      return
    }
    play('bad')
    const fail = r.failure!
    const fails = proveFails + 1
    setProveFails(fails)
    setMistakes((m) => m + 1)
    setMarker({ n: fail.n, label: `falha em n = ${fmtInt(fail.n)}`, tone: 'bad' })
    showAt(fail.n)
    const beyond = fail.n > viewMax
    setMsg({
      tone: 'bad',
      text: (
        <>
          Prova rejeitada. {beyond ? 'Fora da janela do gráfico, em' : 'Em'} <b>n = {fmtInt(fail.n)}</b>: {describe(fail.side, proveWitness, fail.n)}.
          {fails >= 2 && !level.truth && level.allowRefute && <> Será que alguma testemunha funciona? Talvez a alegação seja falsa.</>}
        </>
      ),
    })
  }

  const submitProbe = () => {
    if (solved) return
    const n = Number(probe.replace(/\./g, ''))
    if (!Number.isInteger(n) || n < 1) {
      setMsg({ tone: 'brass', text: 'Digite um número inteiro positivo para n.' })
      return
    }
    const w = duendeWitness
    if (n < w.n0) {
      setMsg({ tone: 'brass', text: `As testemunhas só prometem a desigualdade a partir de n₀ = ${fmtInt(w.n0)}. Escolha n ≥ ${fmtInt(w.n0)}.` })
      return
    }
    const r = refutesAt(claim, f, g, w, n)
    showAt(n)
    if (r.ok && !level.truth) {
      play('good')
      const newWins = [...wins, { w, n }]
      setWins(newWins)
      setMarker({ n, label: `contraexemplo: n = ${fmtInt(n)}`, tone: 'good' })
      setMsg({
        tone: 'good',
        text: (
          <>
            Contraexemplo! {describe(r.side!, w, n)}.
          </>
        ),
      })
      setProbe('')
      if (newWins.length === level.rounds.length) finish('refute', newWins)
      else later(() => {
        setRound((x) => x + 1)
        setMarker(null)
        setViewMax(level.viewN)
      }, 1300)
      return
    }
    play('bad')
    const misses = refuteMisses + 1
    setRefuteMisses(misses)
    setMistakes((m) => m + 1)
    setMarker({ n, label: `n = ${fmtInt(n)}: vale`, tone: 'bad' })
    const okText = theta ? (
      <>
        {values(n, w.c1!).bv} ≤ f({fmtInt(n)}) = {values(n, w.c1!).fv} ≤ {values(n, w.c2!).bv}
      </>
    ) : claim === 'O' ? (
      <>
        f({fmtInt(n)}) = {values(n, w.c!).fv} ≤ {values(n, w.c!).bv} = {fmtRat(w.c!)}·g({fmtInt(n)})
      </>
    ) : (
      <>
        f({fmtInt(n)}) = {values(n, w.c!).fv} ≥ {values(n, w.c!).bv} = {fmtRat(w.c!)}·g({fmtInt(n)})
      </>
    )
    setMsg({
      tone: 'bad',
      text: (
        <>
          Em n = {fmtInt(n)} a desigualdade vale: {okText}. Não é contraexemplo.
          {misses >= 2 && level.truth && (
            <> As testemunhas do Duende parecem valer para todo n ≥ n₀… talvez a alegação seja verdadeira. Tente provar.</>
          )}
          {misses >= 2 && !level.truth && <> Dica: experimente valores de n bem maiores.</>}
        </>
      ),
    })
  }

  const condition =
    claim === 'O' ? (
      <>
        {f.label} ≤ {fmtRat(C_VALUES[cIdx])}·{g.label}
      </>
    ) : claim === 'Ω' ? (
      <>
        {f.label} ≥ {fmtRat(C_VALUES[cIdx])}·{g.label}
      </>
    ) : (
      <>
        {fmtRat(C_VALUES[c1Idx])}·{g.label} ≤ {f.label} ≤ {fmtRat(C_VALUES[c2Idx])}·{g.label}
      </>
    )

  const n0Max = Math.max(60, level.viewN * 4)

  const stage = (
    <>
      <div className="claim panel">
        <span className="eyebrow">Alegação no tribunal</span>
        <p className="claim__who">{level.plaintiff}</p>
        <p className="claim__formula">
          <span className="math">
            f(n) = {f.label} ∈ {SYMBOL[claim]}({g.label})
          </span>
          {mode === 'refute' && <span className="chip chip--bad">você está refutando</span>}
          {mode === 'prove' && <span className="chip chip--good">você está provando</span>}
        </p>
      </div>
      <Bench label="Gráfico do tribunal">
        <GrowthChart f={f} g={g} bounds={bounds} n0={mode === 'choose' ? null : activeWitness.n0} maxN={viewMax} marker={marker} />
        <div className="zoom-row">
          <span className="muted">Janela: n até</span>
          {[1, 4, 16, 64].map((z) => (
            <button
              key={z}
              className={`btn btn--small${viewMax === level.viewN * z ? ' btn--primary' : ''}`}
              onClick={() => setViewMax(level.viewN * z)}
              data-testid={`zoom-${z}`}
            >
              {fmtInt(level.viewN * z)}
            </button>
          ))}
          {![1, 4, 16, 64].some((z) => viewMax === level.viewN * z) && <span className="chip chip--brass">{fmtInt(viewMax)}</span>}
        </div>
      </Bench>
    </>
  )

  const side = (
    <>
      <Objective text={level.objective} />
      {mode === 'choose' && (
        <div className="panel decide" data-testid="decide">
          <span className="eyebrow">Seu veredito</span>
          <p style={{ fontWeight: 600 }}>Como você vai julgar a alegação?</p>
          <button className="btn btn--good btn--block decide__btn" onClick={() => choose('prove')} data-testid="choose-prove">
            <span>
              <strong>Provar</strong>
              <small>exibir testemunhas que valem para todo n ≥ n₀</small>
            </span>
          </button>
          <button className="btn btn--danger btn--block decide__btn" onClick={() => choose('refute')} data-testid="choose-refute">
            <span>
              <strong>Refutar</strong>
              <small>derrubar qualquer testemunha com um contraexemplo</small>
            </span>
          </button>
        </div>
      )}

      {mode === 'prove' && (
        <div className="panel levers" data-testid="prove-panel">
          <span className="eyebrow">Testemunhas</span>
          {theta ? (
            <>
              <Lever label="c₁" index={c1Idx} setIndex={setC1Idx} disabled={solved} testId="lever-c1" />
              <Lever label="c₂" index={c2Idx} setIndex={setC2Idx} disabled={solved} testId="lever-c2" />
            </>
          ) : (
            <Lever label="c" index={cIdx} setIndex={setCIdx} disabled={solved} testId="lever-c" />
          )}
          <div className="lever">
            <div className="lever__head">
              <span className="lever__name math">n₀</span>
              <input
                className="input lever__input"
                inputMode="numeric"
                value={n0}
                disabled={solved}
                onChange={(e) => setN0(Math.max(1, Math.min(1_000_000, Number(e.target.value.replace(/\D/g, '')) || 1)))}
                aria-label="Valor de n₀"
                data-testid="n0-input"
              />
            </div>
            <div className="lever__row">
              <button className="btn btn--small" onClick={() => setN0(Math.max(1, n0 - 1))} disabled={solved || n0 <= 1} aria-label="Diminuir n₀">
                −
              </button>
              <input
                type="range"
                className="slider"
                min={1}
                max={Math.max(n0Max, n0)}
                value={n0}
                disabled={solved}
                onChange={(e) => setN0(Number(e.target.value))}
                aria-label="n₀"
              />
              <button className="btn btn--small" onClick={() => setN0(n0 + 1)} disabled={solved} aria-label="Aumentar n₀">
                +
              </button>
            </div>
          </div>
          <p className="condition">
            Para todo <span className="math">n ≥ {n0}</span>:
            <br />
            <span className="math">{condition}</span>
          </p>
          <button className="btn btn--primary btn--block" onClick={submitProof} disabled={solved} data-testid="submit-proof">
            <Icon name="court" size={18} /> Submeter prova ao tribunal
          </button>
          {level.allowRefute && !solved && (
            <button className="btn btn--ghost btn--small" onClick={() => choose('refute')}>
              Mudar de estratégia: refutar
            </button>
          )}
        </div>
      )}

      {mode === 'refute' && (
        <div className="panel refute" data-testid="refute-panel">
          <div className="refute__rounds">
            <span className="eyebrow">
              Rodada {Math.min(round + 1, level.rounds.length)} de {level.rounds.length}
            </span>
            <span className="refute__dots" aria-hidden>
              {level.rounds.map((_, k) => (
                <span key={k} className={k < wins.length ? 'on' : k === round ? 'cur' : ''} />
              ))}
            </span>
          </div>
          <Speech who="duende" compact>
            Com{' '}
            {theta ? (
              <>
                c₁ = {fmtRat(duendeWitness.c1!)} e c₂ = {fmtRat(duendeWitness.c2!)}
              </>
            ) : (
              <>c = {fmtRat(duendeWitness.c!)}</>
            )}{' '}
            e n₀ = {fmtInt(duendeWitness.n0)}, garanto que a desigualdade vale para todo n ≥ {fmtInt(duendeWitness.n0)}. Duvido que você ache um furo!
          </Speech>
          <label className="field">
            <span className="field__label">Contraexemplo: n =</span>
            <div className="btn-row" style={{ flexWrap: 'nowrap' }}>
              <input
                className="input"
                inputMode="numeric"
                value={probe}
                disabled={solved}
                onChange={(e) => setProbe(e.target.value.replace(/[^\d.]/g, ''))}
                onKeyDown={(e) => e.key === 'Enter' && submitProbe()}
                placeholder={`≥ ${fmtInt(duendeWitness.n0)}`}
                data-testid="probe-input"
              />
              <button className="btn btn--danger" onClick={submitProbe} disabled={solved || probe === ''} data-testid="probe-submit">
                Apontar
              </button>
            </div>
          </label>
          {!solved && (
            <button className="btn btn--ghost btn--small" onClick={() => choose('prove')}>
              Mudar de estratégia: provar
            </button>
          )}
        </div>
      )}
      <div className="btn-row" style={{ alignItems: 'center' }}>
        <span className={`chip ${mistakes === 0 ? 'chip--good' : 'chip--bad'}`} data-testid="mistakes">
          Erros: {mistakes + (firstChoice !== null && firstChoice !== correctMode && mode !== firstChoice ? 1 : 0)}
        </span>
      </div>
      <Feedback msg={msg} />
    </>
  )

  return <LevelLayout stage={stage} side={side} />
}
