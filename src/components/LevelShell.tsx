import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useProgress } from '../app/progress'
import { navigate } from '../app/router'
import { play } from '../app/sound'
import { findLevel, nextLevelId, type LevelDef, type PhaseDef } from '../game/campaign'
import type { Gears as GearCount, LevelOutcome } from '../game/types'
import { Speech } from './Characters'
import { Gears } from './Gears'
import { Icon } from './Icon'
import { Stats } from './Layout'
import { Modal } from './Modal'

interface Props {
  phase: PhaseDef
  level: LevelDef
  index: number
  render: (onFinish: (o: LevelOutcome) => void) => ReactNode
}

export function LevelShell({ phase, level, index, render }: Props) {
  const { save, record, setSetting } = useProgress()
  const [attempt, setAttempt] = useState(0)
  const [briefOpen, setBriefOpen] = useState(true)
  const [hintOpen, setHintOpen] = useState(false)
  const [hintsShown, setHintsShown] = useState(0)
  const [outcome, setOutcome] = useState<(LevelOutcome & { capped: boolean }) | null>(null)
  const hintsRef = useRef(0)
  useEffect(() => {
    hintsRef.current = hintsShown
  }, [hintsShown])

  const onFinish = useCallback((o: LevelOutcome) => {
    setOutcome((prev) => {
      if (prev) return prev
      const capped = o.success && hintsRef.current > 0 && o.gears > 2
      return { ...o, gears: (capped ? 2 : o.gears) as GearCount, capped }
    })
  }, [])

  const recorded = useRef<LevelOutcome | null>(null)
  useEffect(() => {
    if (outcome && recorded.current !== outcome) {
      recorded.current = outcome
      record(level.id, outcome.success, outcome.gears)
      play(outcome.success ? 'success' : 'fail')
    }
  }, [outcome, record, level.id])

  const restart = () => {
    setOutcome(null)
    setHintsShown(0)
    setAttempt((a) => a + 1)
  }

  const nextId = nextLevelId(level.id)
  const next = nextId ? findLevel(nextId) : undefined
  const best = save.levels[level.id]?.gears ?? 0

  const openHint = () => {
    setHintOpen(true)
    if (hintsShown === 0) setHintsShown(1)
  }

  return (
    <div className="level-screen" data-testid={`level-${level.id}`}>
      <header className="topbar">
        <button className="btn btn--small" onClick={() => navigate({ name: 'map', phase: phase.id })} aria-label="Voltar à planta da oficina">
          <Icon name="back" size={18} />
          <span className="btn__text">Planta</span>
        </button>
        <div className="topbar__title">
          <span className="eyebrow">
            Oficina {phase.index}
            <span className="topbar__topic"> · {phase.topic}</span> · Encomenda {index + 1}/{phase.levels.length}
          </span>
          <strong>{level.title}</strong>
        </div>
        <div className="topbar__actions">
          <button className="btn btn--small" onClick={() => setBriefOpen(true)} aria-label="Ordem de serviço (regras)">
            <Icon name="book" size={18} />
            <span className="btn__text">Regras</span>
          </button>
          <button className="btn btn--small btn--primary" onClick={openHint} aria-label="Dica da Mestra" data-testid="hint-button">
            <Icon name="hint" size={18} />
            <span className="btn__text">Dica</span>
          </button>
          <button className="btn btn--small" onClick={restart} aria-label="Recomeçar a encomenda" data-testid="restart-button">
            <Icon name="restart" size={18} />
            <span className="btn__text">Recomeçar</span>
          </button>
          <button
            className="btn btn--small"
            onClick={() => setSetting('sound', !save.settings.sound)}
            aria-label={save.settings.sound ? 'Desligar som' : 'Ligar som'}
            aria-pressed={save.settings.sound}
          >
            <Icon name={save.settings.sound ? 'sound' : 'mute'} size={18} />
          </button>
        </div>
      </header>

      <div key={attempt} className="level-body">
        {render(onFinish)}
      </div>

      {briefOpen && (
        <Modal
          eyebrow={`Ordem de serviço · Oficina ${phase.index}, encomenda ${index + 1}`}
          title={level.title}
          onClose={() => setBriefOpen(false)}
          testId="briefing"
          footer={
            <button className="btn btn--primary btn--big" onClick={() => setBriefOpen(false)} data-testid="briefing-start">
              <Icon name="play" size={18} /> Mãos à obra
            </button>
          }
        >
          <div style={{ display: 'grid', gap: 14 }}>
            <Speech who="mestra">{level.brief}</Speech>
            <div className="panel panel--flat">
              <span className="eyebrow">Objetivo</span>
              <p style={{ fontWeight: 600, marginTop: 2 }}>{level.objective}</p>
            </div>
            <div>
              <span className="eyebrow">Regras</span>
              <ul style={{ margin: '4px 0 0', paddingLeft: 20, display: 'grid', gap: 4 }}>
                {level.rules.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
            <p className="muted" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <Gears value={3} size={16} /> {level.gearRule}
            </p>
          </div>
        </Modal>
      )}

      {hintOpen && (
        <Modal
          eyebrow="Dica da Mestra"
          title={`Dica ${hintsShown} de ${level.hints.length}`}
          onClose={() => setHintOpen(false)}
          testId="hint-modal"
          footer={
            <>
              {hintsShown < level.hints.length && (
                <button className="btn" onClick={() => setHintsShown((h) => h + 1)}>
                  Mais uma dica
                </button>
              )}
              <button className="btn btn--primary" onClick={() => setHintOpen(false)}>
                Voltar ao trabalho
              </button>
            </>
          }
        >
          <div style={{ display: 'grid', gap: 10 }}>
            {level.hints.slice(0, hintsShown).map((h, k) => (
              <Speech key={k} who="mestra" compact>
                {h}
              </Speech>
            ))}
            <p className="muted" style={{ fontSize: 14 }}>
              Usar dicas limita esta tentativa a 2 engrenagens.
            </p>
          </div>
        </Modal>
      )}

      {outcome && (
        <Modal
          wide
          eyebrow={outcome.success ? 'Encomenda concluída' : 'A máquina parou'}
          title={outcome.headline}
          testId="result"
          footer={
            outcome.success ? (
              <>
                <button className="btn" onClick={() => navigate({ name: 'map', phase: phase.id })}>
                  <Icon name="map" size={18} /> Planta
                </button>
                <button className="btn" onClick={restart} data-testid="result-retry">
                  <Icon name="restart" size={18} /> Repetir
                </button>
                {next ? (
                  <button className="btn btn--primary" onClick={() => navigate({ name: 'level', id: next.level.id })} data-testid="result-next">
                    {next.phase.id !== phase.id ? 'Próxima oficina' : 'Próxima encomenda'} <Icon name="next" size={18} />
                  </button>
                ) : (
                  <button className="btn btn--primary" onClick={() => navigate({ name: 'diploma' })} data-testid="result-diploma">
                    <Icon name="seal" size={18} /> Receber o diploma
                  </button>
                )}
              </>
            ) : (
              <>
                <button className="btn" onClick={() => navigate({ name: 'map', phase: phase.id })}>
                  <Icon name="map" size={18} /> Planta
                </button>
                <button className="btn btn--primary" onClick={restart} data-testid="result-retry">
                  <Icon name="restart" size={18} /> Tentar de novo
                </button>
              </>
            )
          }
        >
          <div style={{ display: 'grid', gap: 16 }}>
            {outcome.success && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                <Gears value={outcome.gears} size={40} animate />
                <span className="muted" style={{ fontSize: 14 }}>
                  {outcome.capped ? 'Dica usada: no máximo 2 engrenagens nesta tentativa. ' : ''}
                  Melhor resultado: {Math.max(best, outcome.gears)}/3
                </span>
              </div>
            )}
            {outcome.stats.length > 0 && <Stats stats={outcome.stats} />}
            {outcome.debrief}
          </div>
        </Modal>
      )}
    </div>
  )
}
