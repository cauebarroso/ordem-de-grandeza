import { expect, test } from '@playwright/test'
import { setup } from './helpers'

const SCREENS = ['#/', '#/planta', '#/encomenda/1-2', '#/encomenda/2-5', '#/encomenda/3-3', '#/encomenda/3-4', '#/encomenda/4-3', '#/encomenda/5-3', '#/encomenda/6-2', '#/encomenda/6-3', '#/caderno/balanca']

const VIEWPORTS = [
  { name: 'projetor-1280x720', width: 1280, height: 720 },
  { name: 'fullhd-1920x1080', width: 1920, height: 1080 },
  { name: 'celular-390x844', width: 390, height: 844 },
]

for (const vp of VIEWPORTS) {
  test.describe(vp.name, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } })
    for (const hash of SCREENS) {
      test(`sem rolagem horizontal e sem erros: ${hash}`, async ({ page }) => {
        const errors = await setup(page)
        await page.goto(`./${hash}`)
        const start = page.getByTestId('briefing-start')
        if (await start.isVisible().catch(() => false)) await start.click()
        await page.waitForTimeout(150)
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
        expect(overflow, `overflow horizontal em ${hash}`).toBeLessThanOrEqual(1)
        await page.screenshot({ path: `e2e/screenshots/${vp.name}/${hash.replace(/[#/]+/g, '_').replace(/^_|_$/g, '') || 'inicio'}.png` })
        expect(errors).toEqual([])
      })
    }
  })
}
