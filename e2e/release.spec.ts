import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { expect, test } from '@playwright/test'

const file = resolve('release/ordem-de-grandeza.html')

test.describe('build de arquivo único (abre direto, sem servidor)', () => {
  test.skip(!existsSync(file), 'rode "npm run build:single" antes')

  test('abre via file://, carrega as fontes embutidas e é jogável', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    await page.goto(pathToFileURL(file).href)
    await expect(page.getByRole('heading', { name: /Ordem\s*de\s*Grandeza/ })).toBeVisible()
    const fonts = await page.evaluate(async () => {
      const list = ['600 20px Fraunces', '16px "Plex Sans"', '16px "Plex Mono"', 'italic 16px "Source Serif"']
      // força o carregamento (as fontes estão embutidas como data: URI) e confere
      const loaded = await Promise.all(list.map((f) => document.fonts.load(f)))
      return loaded.map((faces) => faces.length > 0)
    })
    expect(fonts).toEqual([true, true, true, true])
    await page.getByTestId('start').click()
    for (let k = 0; k < 3; k++) await page.getByTestId('intro-next').click()
    await page.getByTestId('briefing-start').click()
    await page.getByTestId('piece-I_1_N').click()
    await page.getByTestId('run-machine').click()
    await expect(page.getByTestId('result')).toBeVisible({ timeout: 15_000 })
    expect(errors).toEqual([])
  })
})
