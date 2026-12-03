import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/ui.css'
import './styles/screens.css'
import './phases/loops/loops.css'
import './phases/asymptotic/asymptotic.css'
import './phases/search/search.css'
import './phases/sorting/sorting.css'
import './phases/greedy/greedy.css'
import './phases/np/np.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
