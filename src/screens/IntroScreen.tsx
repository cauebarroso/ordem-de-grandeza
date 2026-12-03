import { useState } from 'react'
import { useProgress } from '../app/progress'
import { navigate } from '../app/router'
import { Speech } from '../components/Characters'
import { Icon } from '../components/Icon'

const PANELS: { who: 'mestra' | 'duende'; title: string; text: string }[] = [
  {
    who: 'mestra',
    title: 'A Grande Máquina',
    text: 'Boas-vindas, aprendiz. Nesta oficina, a Grande Máquina calcula tudo: o troco do mercado, a agenda dos trens, os cofres da Ordem. Mas cada volta da manivela gasta vapor — e o carvão é caro. Aqui, cada operação conta.',
  },
  {
    who: 'mestra',
    title: 'Seis oficinas, vinte e seis encomendas',
    text: 'Para entrar na Ordem dos Maquinistas, você vai cumprir encomendas em seis oficinas. Em cada uma, suas ações SÃO as operações do algoritmo: abrir uma gaveta, pesar duas caixas, girar uma alavanca. O orçamento é limitado e vem da análise. Quem calcula bem, gasta pouco.',
  },
  {
    who: 'duende',
    title: 'O Duende do Pior Caso',
    text: 'Hehehe. Eu moro na máquina. Nunca minto — está nas regras! Mas, sempre que houver mais de uma resposta possível, eu escolho a que mais atrasa você. Se você me vencer, nenhuma entrada no mundo vence você.',
  },
]

export function IntroScreen() {
  const [k, setK] = useState(0)
  const { markIntroSeen } = useProgress()
  const panel = PANELS[k]
  const last = k === PANELS.length - 1

  const go = () => {
    markIntroSeen()
    navigate({ name: 'level', id: '1-1' })
  }

  return (
    <main className="intro-screen">
      <div className="intro-card panel" data-testid="intro">
        <div className="intro-card__head">
          <span className="eyebrow">
            Prólogo · {k + 1} de {PANELS.length}
          </span>
          <h2>{panel.title}</h2>
        </div>
        <Speech who={panel.who}>{panel.text}</Speech>
        <div className="intro-dots" aria-hidden>
          {PANELS.map((_, i) => (
            <span key={i} className={i === k ? 'on' : ''} />
          ))}
        </div>
        <div className="btn-row" style={{ justifyContent: 'space-between' }}>
          <button className="btn btn--ghost" onClick={() => (k === 0 ? navigate({ name: 'title' }) : setK(k - 1))}>
            <Icon name="back" size={18} /> {k === 0 ? 'Início' : 'Voltar'}
          </button>
          <div className="btn-row">
            {!last && (
              <button className="btn" onClick={go}>
                Pular prólogo
              </button>
            )}
            <button className="btn btn--primary" onClick={() => (last ? go() : setK(k + 1))} data-testid="intro-next">
              {last ? 'Primeira encomenda' : 'Continuar'} <Icon name="next" size={18} />
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}
