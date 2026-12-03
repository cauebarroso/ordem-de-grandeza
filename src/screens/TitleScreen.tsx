import { useProgress } from '../app/progress'
import { navigate } from '../app/router'
import { Icon } from '../components/Icon'
import { MAX_GEARS } from '../game/campaign'
import { nextPendingLevel, totalGears } from '../game/progressLogic'
import { gearPath } from '../lib/gear'

const BIG = gearPath(0, 0, 150, 128, 22, 0)
const MID = gearPath(0, 0, 96, 80, 14, 26)
const SMALL = gearPath(0, 0, 62, 50, 10, 16)

function GearArt() {
  return (
    <svg className="title-art" viewBox="0 0 520 520" aria-hidden>
      <g transform="translate(240 250)">
        <g className="spin spin--slow">
          <path d={BIG} fill="#e3bd66" stroke="#1f2430" strokeWidth="3" fillRule="evenodd" />
          <circle r="104" fill="none" stroke="#a8761f" strokeWidth="2" strokeDasharray="4 7" />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <path key={a} d="M0 -118 V -74" stroke="#a8761f" strokeWidth="9" strokeLinecap="round" transform={`rotate(${a})`} />
          ))}
        </g>
        <circle r="66" fill="#fbf8f2" stroke="#1f2430" strokeWidth="3" />
        <g aria-label="Θ" role="img">
          <ellipse rx="27" ry="37" fill="none" stroke="#1f2430" strokeWidth="9" />
          <path d="M -15 0 H 15" stroke="#1f2430" strokeWidth="8" strokeLinecap="round" />
        </g>
      </g>
      <g transform="translate(424 116)">
        <g className="spin spin--rev">
          <path d={MID} fill="#c9a24c" stroke="#1f2430" strokeWidth="3" fillRule="evenodd" />
        </g>
        <text y="12" textAnchor="middle" className="title-art__glyph title-art__glyph--small">
          O
        </text>
      </g>
      <g transform="translate(430 402)">
        <g className="spin spin--rev-fast">
          <path d={SMALL} fill="#f3e2b8" stroke="#1f2430" strokeWidth="3" fillRule="evenodd" />
        </g>
        <text y="9" textAnchor="middle" className="title-art__glyph title-art__glyph--tiny">
          Ω
        </text>
      </g>
    </svg>
  )
}

export function TitleScreen() {
  const { save } = useProgress()
  const gears = totalGears(save)
  const started = Object.keys(save.levels).length > 0
  const pending = nextPendingLevel(save)

  const start = () => {
    if (!save.seenIntro) navigate({ name: 'intro' })
    else if (pending) navigate({ name: 'level', id: pending })
    else navigate({ name: 'map' })
  }

  return (
    <main className="title-screen">
      <div className="title-screen__text">
        <span className="eyebrow">Um serious game de Análise e Projeto de Algoritmos</span>
        <h1 className="title-logo">
          Ordem
          <span className="title-logo__de">de</span>
          Grandeza
        </h1>
        <p className="title-tagline">Na oficina da Grande Máquina, cada operação custa vapor. Prove que você sabe calcular gastando o mínimo.</p>
        <div className="title-actions">
          <button className="btn btn--primary btn--big" onClick={start} data-testid="start">
            <Icon name="play" size={20} /> {started ? 'Continuar' : 'Começar'}
          </button>
          <button className="btn btn--big" onClick={() => navigate({ name: 'map' })} data-testid="open-map">
            <Icon name="map" size={20} /> Planta da oficina
          </button>
        </div>
        <div className="title-links">
          <button className="btn btn--ghost" onClick={() => navigate({ name: 'codex' })}>
            <Icon name="book" size={18} /> Caderno da Ordem
          </button>
          <button className="btn btn--ghost" onClick={() => navigate({ name: 'about' })}>
            <Icon name="info" size={18} /> Sobre o jogo
          </button>
          <button className="btn btn--ghost" onClick={() => navigate({ name: 'settings' })}>
            <Icon name="settings" size={18} /> Ajustes
          </button>
        </div>
        {started && (
          <p className="title-progress">
            <Icon name="gear" size={18} /> {gears} de {MAX_GEARS} engrenagens conquistadas
          </p>
        )}
      </div>
      <div className="title-screen__art">
        <GearArt />
        <blockquote className="title-quote">
          “Sempre que um resultado for buscado com o auxílio da Máquina, surgirá a pergunta: por qual caminho de cálculo a máquina pode chegar a
          esses resultados no menor tempo?”
          <cite>Charles Babbage, 1864 (tradução livre)</cite>
        </blockquote>
      </div>
    </main>
  )
}
