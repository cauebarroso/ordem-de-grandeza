/** Acesso seguro ao localStorage: nunca lança (modo privado, iframe sandbox, cota cheia). */
const KEY = 'ordem-de-grandeza:v1'

export function loadRaw(): unknown {
  try {
    const text = window.localStorage.getItem(KEY)
    return text ? JSON.parse(text) : null
  } catch {
    return null
  }
}

/** O navegador permite gravar? (modo privado restrito, iframe sandbox…) */
export function storageAvailable(): boolean {
  try {
    const probe = `${KEY}:probe`
    window.localStorage.setItem(probe, '1')
    window.localStorage.removeItem(probe)
    return true
  } catch {
    return false
  }
}

export function saveRaw(data: unknown): boolean {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}
