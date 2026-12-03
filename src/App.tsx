import { useEffect } from 'react'
import { ProgressProvider } from './app/progress'
import { useRoute, type Route } from './app/router'
import { AboutScreen } from './screens/AboutScreen'
import { CodexScreen } from './screens/CodexScreen'
import { DiplomaScreen } from './screens/DiplomaScreen'
import { IntroScreen } from './screens/IntroScreen'
import { LevelScreen } from './screens/LevelScreen'
import { MapScreen } from './screens/MapScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { TitleScreen } from './screens/TitleScreen'

function titleFor(r: Route): string {
  switch (r.name) {
    case 'level':
      return `Encomenda ${r.id.replace('-', '.')} · Ordem de Grandeza`
    case 'map':
      return 'Planta da Oficina · Ordem de Grandeza'
    case 'codex':
      return 'Caderno da Ordem · Ordem de Grandeza'
    case 'diploma':
      return 'Diploma · Ordem de Grandeza'
    default:
      return 'Ordem de Grandeza'
  }
}

function Screen({ route }: { route: Route }) {
  switch (route.name) {
    case 'title':
      return <TitleScreen />
    case 'intro':
      return <IntroScreen />
    case 'map':
      return <MapScreen selected={route.phase} />
    case 'level':
      return <LevelScreen id={route.id} />
    case 'codex':
      return <CodexScreen entry={route.entry} />
    case 'about':
      return <AboutScreen />
    case 'settings':
      return <SettingsScreen />
    case 'diploma':
      return <DiplomaScreen />
  }
}

export default function App() {
  const route = useRoute()
  useEffect(() => {
    document.title = titleFor(route)
    window.scrollTo(0, 0)
  }, [route])
  return (
    <ProgressProvider>
      <Screen route={route} />
    </ProgressProvider>
  )
}
