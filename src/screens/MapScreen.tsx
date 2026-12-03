import { useProgress } from '../app/progress'
import { navigate } from '../app/router'
import { Speech } from '../components/Characters'
import { Gears } from '../components/Gears'
import { Icon } from '../components/Icon'
import { MAX_GEARS, PHASES, phaseById, type PhaseDef } from '../game/campaign'
import { campaignCompleted, isPhaseCompleted, isPhaseUnlocked, phaseGears, totalGears } from '../game/progressLogic'

/** Posições das estações na planta (viewBox 900 × 560). */
const SPOTS = [
  { x: 150, y: 150 },
  { x: 450, y: 118 },
  { x: 750, y: 150 },
  { x: 750, y: 410 },
  { x: 450, y: 442 },
  { x: 150, y: 410 },
]

/** Tubulação entre estações consecutivas (curvas de Bézier contínuas). */
const SEGMENTS = [
  'M150 150 C 260 90, 340 90, 450 118',
  'M450 118 C 560 146, 650 200, 750 150',
  'M750 150 C 880 90, 880 470, 750 410',
  'M750 410 C 620 350, 560 470, 450 442',
  'M450 442 C 340 414, 260 370, 150 410',
]
const PIPE = SEGMENTS.join(' ')

export function MapScreen({ selected }: { selected?: string }) {
  const { save } = useProgress()
  const gears = totalGears(save)
  const firstOpen = [...PHASES].reverse().find((p) => isPhaseUnlocked(save, p)) ?? PHASES[0]
  const phase = (selected && phaseById(selected)) || firstOpen
  const done = campaignCompleted(save)

  return (
    <main className="map-screen">
      <header className="map-header">
        <button className="btn btn--small" onClick={() => navigate({ name: 'title' })}>
          <Icon name="back" size={18} /> Início
        </button>
        <div className="map-header__title">
          <span className="eyebrow">Ordem de Grandeza</span>
          <h1>Planta da Oficina</h1>
        </div>
        <div className="map-header__actions">
          <span className="chip chip--brass" data-testid="total-gears">
            <Icon name="gear" size={16} /> {gears} / {MAX_GEARS}
          </span>
          <button className="btn btn--small" onClick={() => navigate({ name: 'codex' })}>
            <Icon name="book" size={18} /> Caderno
          </button>
          <button className="btn btn--small" onClick={() => navigate({ name: 'settings' })} aria-label="Ajustes">
            <Icon name="settings" size={18} />
          </button>
          {done && (
            <button className="btn btn--small btn--primary" onClick={() => navigate({ name: 'diploma' })} data-testid="open-diploma">
              <Icon name="seal" size={18} /> Diploma
            </button>
          )}
        </div>
      </header>

      <div className="map-body">
        <div className="blueprint panel" aria-label="Oficinas">
          <svg viewBox="0 0 900 560" className="blueprint__svg" role="presentation">
            <defs>
              <pattern id="bp-grid" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M30 0H0V30" fill="none" stroke="rgba(47,79,127,.12)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="900" height="560" fill="url(#bp-grid)" />
            <path d={PIPE} fill="none" stroke="#1f2430" strokeWidth="16" strokeLinecap="round" />
            <path d={PIPE} fill="none" stroke="#ddd1bc" strokeWidth="10" strokeLinecap="round" />
            {SEGMENTS.map((d, k) =>
              isPhaseCompleted(save, PHASES[k]) ? <path key={k} d={d} fill="none" stroke="#a8761f" strokeWidth="10" strokeLinecap="round" /> : null,
            )}
            <text x="450" y="290" textAnchor="middle" className="blueprint__caption">
              OFICINA DA GRANDE MÁQUINA — PLANTA BAIXA
            </text>
            <text x="450" y="312" textAnchor="middle" className="blueprint__sub">
              escala: 1 operação = 1 unidade de vapor
            </text>
          </svg>
          <ol className="stations">
            {PHASES.map((p, k) => {
              const open = isPhaseUnlocked(save, p)
              const complete = isPhaseCompleted(save, p)
              const g = phaseGears(save, p)
              return (
                <li key={p.id} className="station-wrap" style={{ left: `${(SPOTS[k].x / 900) * 100}%`, top: `${(SPOTS[k].y / 560) * 100}%` }}>
                  <button
                    className={`station${open ? '' : ' station--locked'}${complete ? ' station--done' : ''}${phase.id === p.id ? ' station--selected' : ''}`}
                    onClick={() => navigate({ name: 'map', phase: p.id }, true)}
                    aria-pressed={phase.id === p.id}
                    data-testid={`station-${p.id}`}
                  >
                    <span className="station__medal">
                      <Icon name={open ? p.icon : 'lock'} size={34} />
                      <span className="station__num">{p.index}</span>
                    </span>
                    <span className="station__label">
                      <strong>{p.title}</strong>
                      <span>{p.topic}</span>
                      {open && (
                        <span className="station__gears">
                          <Icon name="gear" size={13} /> {g.got}/{g.max}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>

        <PhasePanel phase={phase} />
      </div>
    </main>
  )
}

function PhasePanel({ phase }: { phase: PhaseDef }) {
  const { save, unlocked } = useProgress()
  const open = isPhaseUnlocked(save, phase)
  const g = phaseGears(save, phase)
  return (
    <aside className="phase-panel panel" data-testid="phase-panel">
      <span className="eyebrow">
        Oficina {phase.index} · {phase.topic}
      </span>
      <h2 className="phase-panel__title">{phase.title}</h2>
      {open ? (
        <>
          <Speech who="mestra" compact>
            {phase.intro}
          </Speech>
          <div className="phase-panel__concepts">
            {phase.concepts.map((c) => (
              <span key={c} className="chip">
                {c}
              </span>
            ))}
          </div>
          <ol className="level-list">
            {phase.levels.map((l, k) => {
              const rec = save.levels[l.id]
              const can = unlocked(l.id)
              return (
                <li key={l.id}>
                  <button
                    className={`level-item${can ? '' : ' level-item--locked'}${rec?.completed ? ' level-item--done' : ''}`}
                    disabled={!can}
                    onClick={() => navigate({ name: 'level', id: l.id })}
                    data-testid={`open-level-${l.id}`}
                  >
                    <span className="level-item__num">
                      {phase.index}.{k + 1}
                    </span>
                    <span className="level-item__title">{l.title}</span>
                    <span className="level-item__meta">
                      {can ? <Gears value={rec?.gears ?? 0} size={17} /> : <Icon name="lock" size={17} />}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
          <div className="phase-panel__foot">
            <span className="muted">
              <Icon name="gear" size={15} /> {g.got} de {g.max} engrenagens
            </span>
            <button className="btn btn--small btn--ghost" onClick={() => navigate({ name: 'codex', entry: phase.id })}>
              <Icon name="book" size={17} /> Ler no Caderno
            </button>
          </div>
        </>
      ) : (
        <div className="phase-panel__locked">
          <Icon name="lock" size={28} />
          <p>Conclua todas as encomendas da oficina anterior para abrir esta. (Para demonstrações, ative o modo apresentação nos Ajustes.)</p>
        </div>
      )}
    </aside>
  )
}
