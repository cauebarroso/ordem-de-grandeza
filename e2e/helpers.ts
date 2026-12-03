import { expect, type Page } from '@playwright/test'

export interface SaveOptions {
  demoMode?: boolean
  reducedMotion?: boolean
  seenIntro?: boolean
  levels?: Record<string, { gears: number; completed: boolean; attempts: number }>
}

/** Prepara o localStorage antes de a página carregar e coleta erros do console. */
export async function setup(page: Page, opts: SaveOptions = {}): Promise<string[]> {
  const save = {
    version: 1,
    levels: opts.levels ?? {},
    settings: { sound: false, reducedMotion: opts.reducedMotion ?? true, demoMode: opts.demoMode ?? true },
    seenIntro: opts.seenIntro ?? true,
  }
  await page.addInitScript((s) => {
    if (!sessionStorage.getItem('e2e-init')) {
      localStorage.setItem('ordem-de-grandeza:v1', s)
      sessionStorage.setItem('e2e-init', '1')
    }
  }, JSON.stringify(save))
  const errors: string[] = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  return errors
}

export async function openLevel(page: Page, id: string) {
  await page.goto(`./#/encomenda/${id}`)
  await page.getByTestId('briefing-start').click()
}

export async function expectResult(page: Page, gears: number) {
  const result = page.getByTestId('result')
  await expect(result).toBeVisible()
  await expect(result.getByRole('img', { name: `${gears} de 3 engrenagens` })).toBeVisible()
}
