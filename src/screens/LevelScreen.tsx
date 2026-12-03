import type { ReactNode } from 'react'
import { useProgress } from '../app/progress'
import { navigate } from '../app/router'
import { Icon } from '../components/Icon'
import { LevelShell } from '../components/LevelShell'
import { findLevel, type LevelDef } from '../game/campaign'
import type { LevelOutcome } from '../game/types'
import { AsymptoticLevelView } from '../phases/asymptotic/AsymptoticLevel'
import { CoinChangeLevelView } from '../phases/greedy/CoinChangeLevel'
import { RuleLevelView } from '../phases/greedy/RuleLevel'
import { ScheduleLevelView } from '../phases/greedy/ScheduleLevel'
import { LoopsBuildLevelView } from '../phases/loops/LoopsBuildLevel'
import { LoopsPredictLevelView } from '../phases/loops/LoopsPredictLevel'
import { CertificateLevelView } from '../phases/np/CertificateLevel'
import { VaultLevelView } from '../phases/np/VaultLevel'
import { CoinLevelView } from '../phases/search/CoinLevel'
import { DrawerSearchLevelView } from '../phases/search/DrawerSearchLevel'
import { ManualMergeLevelView } from '../phases/sorting/ManualMergeLevel'
import { MergePlanLevelView } from '../phases/sorting/MergePlanLevel'

function renderLevel(level: LevelDef, onFinish: (o: LevelOutcome) => void): ReactNode {
  switch (level.kind) {
    case 'loops-build':
      return <LoopsBuildLevelView level={level} onFinish={onFinish} />
    case 'loops-predict':
      return <LoopsPredictLevelView level={level} onFinish={onFinish} />
    case 'asymptotic':
      return <AsymptoticLevelView level={level} onFinish={onFinish} />
    case 'drawer-search':
      return <DrawerSearchLevelView level={level} onFinish={onFinish} />
    case 'coin':
      return <CoinLevelView level={level} onFinish={onFinish} />
    case 'manual-merge':
      return <ManualMergeLevelView level={level} onFinish={onFinish} />
    case 'merge-plan':
      return <MergePlanLevelView level={level} onFinish={onFinish} />
    case 'coin-change':
      return <CoinChangeLevelView level={level} onFinish={onFinish} />
    case 'schedule':
      return <ScheduleLevelView level={level} onFinish={onFinish} />
    case 'greedy-rule':
      return <RuleLevelView level={level} onFinish={onFinish} />
    case 'vault':
      return <VaultLevelView level={level} onFinish={onFinish} />
    case 'certificate':
      return <CertificateLevelView level={level} onFinish={onFinish} />
  }
}

export function LevelScreen({ id }: { id: string }) {
  const { unlocked } = useProgress()
  const found = findLevel(id)
  if (!found || !unlocked(id)) {
    return (
      <main className="center-screen">
        <div className="panel" style={{ maxWidth: 480, display: 'grid', gap: 12 }}>
          <Icon name="lock" size={28} />
          <h2>{found ? 'Encomenda trancada' : 'Encomenda não encontrada'}</h2>
          <p>
            {found
              ? 'Conclua as encomendas anteriores para abrir esta. Para demonstrações, ative o modo apresentação nos Ajustes.'
              : 'Esse endereço não corresponde a nenhuma encomenda.'}
          </p>
          <button className="btn btn--primary" onClick={() => navigate({ name: 'map' })}>
            <Icon name="map" size={18} /> Voltar à planta
          </button>
        </div>
      </main>
    )
  }
  const { phase, level, index } = found
  return <LevelShell key={level.id} phase={phase} level={level} index={index} render={(onFinish) => renderLevel(level, onFinish)} />
}
