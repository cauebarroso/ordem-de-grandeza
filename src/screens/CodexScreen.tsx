import { useProgress } from '../app/progress'
import { navigate } from '../app/router'
import { Icon } from '../components/Icon'
import { phaseById } from '../game/campaign'
import { CODEX } from '../game/codex'
import { isPhaseUnlocked } from '../game/progressLogic'

export function CodexScreen({ entry }: { entry?: string }) {
  const { save } = useProgress()
  const open = (phaseId?: string) => {
    if (!phaseId) return true
    const p = phaseById(phaseId)
    return p ? isPhaseUnlocked(save, p) : false
  }
  const current = CODEX.find((e) => e.id === entry && open(e.phaseId)) ?? CODEX[0]

  return (
    <main className="page">
      <header className="page__header">
        <button className="btn btn--small" onClick={() => window.history.length > 1 ? window.history.back() : navigate({ name: 'map' })}>
          <Icon name="back" size={18} /> Voltar
        </button>
        <div>
          <span className="eyebrow">Material de revisão</span>
          <h1>Caderno da Ordem</h1>
        </div>
      </header>
      <div className="codex">
        <nav className="codex__nav panel" aria-label="Páginas do caderno">
          {CODEX.map((e) => {
            const ok = open(e.phaseId)
            return (
              <button
                key={e.id}
                className={`codex__link${current.id === e.id ? ' codex__link--on' : ''}`}
                disabled={!ok}
                onClick={() => navigate({ name: 'codex', entry: e.id }, true)}
                data-testid={`codex-${e.id}`}
              >
                {ok ? <Icon name="book" size={16} /> : <Icon name="lock" size={16} />}
                <span>{e.title}</span>
              </button>
            )
          })}
          <p className="muted" style={{ fontSize: 13, padding: '6px 4px 0' }}>
            Cada página abre junto com a sua oficina.
          </p>
        </nav>
        <article className="codex__page panel" data-testid="codex-page">
          <h2>{current.title}</h2>
          <div className="prose">{current.body}</div>
        </article>
      </div>
    </main>
  )
}
