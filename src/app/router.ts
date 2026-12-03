/** Roteador mínimo por hash: links diretos (#/nivel/3-2) e botão "voltar" do navegador. */
import { useSyncExternalStore } from 'react'

export type Route =
  | { name: 'title' }
  | { name: 'intro' }
  | { name: 'map'; phase?: string }
  | { name: 'level'; id: string }
  | { name: 'codex'; entry?: string }
  | { name: 'about' }
  | { name: 'settings' }
  | { name: 'diploma' }

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
  switch (parts[0]) {
    case undefined:
      return { name: 'title' }
    case 'prologo':
      return { name: 'intro' }
    case 'planta':
      return { name: 'map', phase: parts[1] }
    case 'encomenda':
      return parts[1] ? { name: 'level', id: parts[1] } : { name: 'map' }
    case 'caderno':
      return { name: 'codex', entry: parts[1] }
    case 'sobre':
      return { name: 'about' }
    case 'ajustes':
      return { name: 'settings' }
    case 'diploma':
      return { name: 'diploma' }
    default:
      return { name: 'title' }
  }
}

export function toHash(r: Route): string {
  switch (r.name) {
    case 'title':
      return '#/'
    case 'intro':
      return '#/prologo'
    case 'map':
      return r.phase ? `#/planta/${r.phase}` : '#/planta'
    case 'level':
      return `#/encomenda/${r.id}`
    case 'codex':
      return r.entry ? `#/caderno/${r.entry}` : '#/caderno'
    case 'about':
      return '#/sobre'
    case 'settings':
      return '#/ajustes'
    case 'diploma':
      return '#/diploma'
  }
}

export function navigate(r: Route, replace = false): void {
  const hash = toHash(r)
  if (replace) window.location.replace(hash)
  else window.location.hash = hash
}

function subscribe(cb: () => void): () => void {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

const getSnapshot = () => window.location.hash

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, getSnapshot, () => '')
  return parseHash(hash)
}
