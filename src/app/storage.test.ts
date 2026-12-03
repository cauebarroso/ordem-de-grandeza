import { describe, expect, it } from 'vitest'
import { loadRaw, saveRaw, storageAvailable } from './storage'

describe('armazenamento indisponível (modo privado, iframe sandbox, ambiente sem window)', () => {
  it('nunca lança erro: lê null, não grava e avisa que não persiste', () => {
    // No ambiente de teste (Node) não existe window/localStorage: simula o pior caso.
    expect(loadRaw()).toBeNull()
    expect(saveRaw({ version: 1 })).toBe(false)
    expect(storageAvailable()).toBe(false)
  })
})
