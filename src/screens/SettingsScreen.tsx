import { useState } from 'react'
import { useProgress } from '../app/progress'
import { navigate } from '../app/router'
import { Icon } from '../components/Icon'
import { Modal } from '../components/Modal'
import type { Settings } from '../game/progressLogic'

const OPTIONS: { key: keyof Settings; title: string; text: string }[] = [
  { key: 'sound', title: 'Efeitos sonoros', text: 'Cliques, pesagens e sinos sintetizados no navegador.' },
  { key: 'reducedMotion', title: 'Reduzir animações', text: 'Pula as animações de máquinas, balanças e gavetas.' },
  {
    key: 'demoMode',
    title: 'Modo apresentação',
    text: 'Desbloqueia todas as oficinas e encomendas, para demonstrar qualquer parte do jogo sem jogar a campanha inteira.',
  },
]

export function SettingsScreen() {
  const { save, setSetting, reset, persistent } = useProgress()
  const [confirm, setConfirm] = useState(false)
  const [done, setDone] = useState(false)
  return (
    <main className="page page--narrow">
      <header className="page__header">
        <button className="btn btn--small" onClick={() => (window.history.length > 1 ? window.history.back() : navigate({ name: 'title' }))}>
          <Icon name="back" size={18} /> Voltar
        </button>
        <div>
          <span className="eyebrow">Ordem de Grandeza</span>
          <h1>Ajustes</h1>
        </div>
      </header>
      <div className="panel settings">
        {OPTIONS.map((o) => (
          <label key={o.key} className="setting">
            <span>
              <strong>{o.title}</strong>
              <small>{o.text}</small>
            </span>
            <input
              type="checkbox"
              className="switch"
              checked={save.settings[o.key]}
              onChange={(e) => setSetting(o.key, e.target.checked)}
              data-testid={`setting-${o.key}`}
            />
          </label>
        ))}
      </div>
      <div className="panel settings">
        <div className="setting">
          <span>
            <strong>Zerar progresso</strong>
            <small>Apaga engrenagens e desbloqueios (os ajustes acima são mantidos).</small>
          </span>
          <button className="btn btn--danger btn--small" onClick={() => setConfirm(true)} data-testid="reset">
            Zerar
          </button>
        </div>
        {done && <p className="good">Progresso zerado.</p>}
        {!persistent && (
          <p className="bad" style={{ fontSize: 14 }}>
            Este navegador não permite salvar dados: o progresso vale só até fechar a página.
          </p>
        )}
      </div>
      {confirm && (
        <Modal
          title="Zerar todo o progresso?"
          eyebrow="Confirmação"
          onClose={() => setConfirm(false)}
          footer={
            <>
              <button className="btn" onClick={() => setConfirm(false)}>
                Cancelar
              </button>
              <button
                className="btn btn--danger"
                onClick={() => {
                  reset()
                  setConfirm(false)
                  setDone(true)
                }}
                data-testid="reset-confirm"
              >
                Sim, zerar
              </button>
            </>
          }
        >
          <p>Todas as engrenagens conquistadas serão apagadas e as oficinas voltarão a ficar trancadas.</p>
        </Modal>
      )}
    </main>
  )
}
