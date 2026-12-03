import { expect, test } from '@playwright/test'
import { expectResult, setup } from './helpers'

test('fluxo de um jogador novo: início → prólogo → encomenda → planta com desbloqueio', async ({ page }) => {
  const errors = await setup(page, { demoMode: false, seenIntro: false })
  await page.goto('./')
  await page.getByTestId('start').click()
  await expect(page.getByTestId('intro')).toBeVisible()
  for (let k = 0; k < 3; k++) await page.getByTestId('intro-next').click()
  // primeira encomenda
  await expect(page.getByTestId('briefing')).toBeVisible()
  await page.getByTestId('briefing-start').click()
  await page.getByTestId('piece-I_1_N').click()
  await page.getByTestId('run-machine').click()
  await expectResult(page, 3)
  await page.getByRole('button', { name: 'Planta' }).last().click()
  await expect(page.getByTestId('phase-panel')).toBeVisible()
  await expect(page.getByTestId('open-level-1-2')).toBeEnabled()
  await expect(page.getByTestId('open-level-1-3')).toBeDisabled()
  await expect(page.getByTestId('total-gears')).toContainText('3 / 78')
  expect(errors).toEqual([])
})

test('progresso persiste após recarregar a página', async ({ page }) => {
  await setup(page, { demoMode: false, levels: { '1-1': { gears: 2, completed: true, attempts: 1 } } })
  await page.goto('./#/planta')
  await expect(page.getByTestId('total-gears')).toContainText('2 / 78')
  await page.reload()
  await expect(page.getByTestId('total-gears')).toContainText('2 / 78')
})

test('encomenda trancada não abre por link direto (sem modo apresentação)', async ({ page }) => {
  await setup(page, { demoMode: false })
  await page.goto('./#/encomenda/4-2')
  await expect(page.getByText('Encomenda trancada')).toBeVisible()
})

test('modo apresentação nos Ajustes desbloqueia todas as oficinas', async ({ page }) => {
  await setup(page, { demoMode: false })
  await page.goto('./#/ajustes')
  await page.getByTestId('setting-demoMode').check()
  await page.goto('./#/planta/cofre')
  await expect(page.getByTestId('open-level-6-3')).toBeEnabled()
})

test('dica limita a 2 engrenagens', async ({ page }) => {
  await setup(page)
  await page.goto('./#/encomenda/1-1')
  await page.getByTestId('briefing-start').click()
  await page.getByTestId('hint-button').click()
  await expect(page.getByTestId('hint-modal')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByTestId('piece-I_1_N').click()
  await page.getByTestId('run-machine').click()
  await expectResult(page, 2)
})

test('caderno: páginas abrem junto com as oficinas', async ({ page }) => {
  await setup(page, { demoMode: false })
  await page.goto('./#/caderno')
  await expect(page.getByTestId('codex-lacos')).toBeEnabled()
  await expect(page.getByTestId('codex-cofre')).toBeDisabled()
})

test('diploma ao concluir a campanha', async ({ page }) => {
  const levels: Record<string, { gears: number; completed: boolean; attempts: number }> = {}
  const counts = [6, 6, 4, 3, 4, 3]
  counts.forEach((c, p) => {
    for (let k = 1; k <= c; k++) levels[`${p + 1}-${k}`] = { gears: 3, completed: true, attempts: 1 }
  })
  await setup(page, { demoMode: false, levels })
  await page.goto('./#/diploma')
  await expect(page.getByTestId('diploma')).toContainText('Selo de Ouro')
  await expect(page.getByTestId('diploma')).toContainText('78 de 78')
})
