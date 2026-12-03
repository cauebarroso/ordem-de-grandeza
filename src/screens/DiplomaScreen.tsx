import { useState } from 'react'
import { useProgress } from '../app/progress'
import { navigate } from '../app/router'
import { Gears } from '../components/Gears'
import { Icon } from '../components/Icon'
import { MAX_GEARS, PHASES } from '../game/campaign'
import { campaignCompleted, phaseGears, sealFor, totalGears, type Seal } from '../game/progressLogic'
import { gearPath } from '../lib/gear'

const SEAL_NAME: Record<Seal, string> = { ouro: 'Selo de Ouro', prata: 'Selo de Prata', latao: 'Selo de Latão' }
const SEAL_COLOR: Record<Seal, string> = { ouro: '#e3bd66', prata: '#c9ccd2', latao: '#c9935a' }
const SEAL_GEAR = gearPath(60, 60, 56, 48, 24, 0)

function SealMark({ seal }: { seal: Seal }) {
  return (
    <svg viewBox="0 0 120 120" className="seal" role="img" aria-label={SEAL_NAME[seal]}>
      <path d={SEAL_GEAR} fill={SEAL_COLOR[seal]} stroke="#1f2430" strokeWidth="2.5" />
      <circle cx="60" cy="60" r="38" fill="none" stroke="#1f2430" strokeWidth="1.5" strokeDasharray="2 3" />
      <ellipse cx="60" cy="60" rx="12" ry="17" fill="none" stroke="#1f2430" strokeWidth="4.5" />
      <path d="M 53 60 H 67" stroke="#1f2430" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

export function DiplomaScreen() {
  const { save } = useProgress()
  const done = campaignCompleted(save)
  const gears = totalGears(save)
  const seal = sealFor(gears)
  const [date] = useState(() => new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }))

  if (!done) {
    return (
      <main className="center-screen">
        <div className="panel" style={{ maxWidth: 520, display: 'grid', gap: 12 }}>
          <Icon name="seal" size={30} />
          <h2>O diploma ainda não está pronto</h2>
          <p>Conclua todas as encomendas das seis oficinas para receber o Diploma da Ordem. Você tem {gears} de {MAX_GEARS} engrenagens.</p>
          <button className="btn btn--primary" onClick={() => navigate({ name: 'map' })}>
            <Icon name="map" size={18} /> Voltar à planta
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="page diploma-page">
      <div className="diploma" data-testid="diploma">
        <div className="diploma__inner">
          <span className="eyebrow">Ordem dos Maquinistas · Oficina da Grande Máquina</span>
          <h1 className="diploma__title">Diploma da Ordem</h1>
          <p className="diploma__text">
            Certifica-se que o(a) aprendiz cumpriu as 26 encomendas das seis oficinas, provando saber medir, comparar e projetar algoritmos — e
            enfrentar o Duende do Pior Caso.
          </p>
          <div className="diploma__seal">
            <SealMark seal={seal} />
            <div>
              <strong>{SEAL_NAME[seal]}</strong>
              <span>
                {gears} de {MAX_GEARS} engrenagens ({Math.round((gears / MAX_GEARS) * 100)}%)
              </span>
            </div>
          </div>
          <table className="table diploma__table">
            <tbody>
              {PHASES.map((p) => {
                const g = phaseGears(save, p)
                return (
                  <tr key={p.id}>
                    <td>
                      <b>
                        {p.index}. {p.title}
                      </b>
                      <br />
                      <span className="muted">{p.takeaway}</span>
                    </td>
                    <td className="num">
                      <Gears value={Math.round((g.got / g.max) * 3)} size={16} />
                      <br />
                      <span className="muted">
                        {g.got}/{g.max}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <p className="diploma__sign">
            <span>Mestra Teodora, engenheira-chefe</span>
            <span>{date}</span>
          </p>
        </div>
      </div>
      <div className="btn-row diploma__actions">
        <button className="btn" onClick={() => navigate({ name: 'map' })}>
          <Icon name="map" size={18} /> Planta
        </button>
        <button className="btn" onClick={() => window.print()}>
          Imprimir diploma
        </button>
        <button className="btn btn--primary" onClick={() => navigate({ name: 'map' })}>
          <Icon name="gear" size={18} /> Buscar mais engrenagens
        </button>
      </div>
    </main>
  )
}
