import { expect, test } from '@playwright/test'
import { expectResult, openLevel, setup } from './helpers'

test.describe('Oficina 1 — laços', () => {
  test('1.1: montar a máquina certa na primeira ligação vale 3 engrenagens', async ({ page }) => {
    const errors = await setup(page)
    await openLevel(page, '1-1')
    await page.getByTestId('piece-I_1_N').click()
    await page.getByTestId('run-machine').click()
    await expectResult(page, 3)
    expect(errors).toEqual([])
  })

  test('1.3: erro por um é detectado e explicado; depois acerta com 2 engrenagens', async ({ page }) => {
    await setup(page)
    await openLevel(page, '1-3')
    await page.getByTestId('piece-I_1_N').click()
    await page.getByTestId('piece-J_I_N').click()
    await page.getByTestId('run-machine').click()
    await expect(page.getByTestId('feedback')).toContainText('n(n + 1)/2')
    await page.getByTestId('piece-J_I1_N').click()
    await page.getByTestId('run-machine').click()
    await expectResult(page, 2)
  })

  test('1.6: a cascata — previsões 31 e 2047', async ({ page }) => {
    await setup(page)
    await openLevel(page, '1-6')
    await page.getByTestId('predict-input').fill('31')
    await page.getByTestId('predict-submit').click()
    await expect(page.getByTestId('breakdown')).toContainText('total: 31')
    await page.getByTestId('predict-next').click()
    await page.getByTestId('predict-input').fill('2047')
    await page.getByTestId('predict-submit').click()
    await page.getByTestId('predict-finish').click()
    await expectResult(page, 3)
  })
})

test.describe('Oficina 2 — tribunal', () => {
  test('2.1: provar com c = 4 e n₀ = 8', async ({ page }) => {
    await setup(page)
    await openLevel(page, '2-1')
    await page.getByTestId('lever-c').fill('21') // C_VALUES[21] = 4
    await expect(page.getByTestId('lever-c-value')).toHaveText('4')
    await page.getByTestId('n0-input').fill('8')
    await page.getByTestId('submit-proof').click()
    await expectResult(page, 3)
  })

  test('2.3: armadilha da janela e refutação em três rodadas', async ({ page }) => {
    await setup(page)
    await openLevel(page, '2-3')
    await page.getByTestId('choose-prove').click()
    await page.getByTestId('lever-c').fill('32') // c = 15: parece valer até n = 60
    await page.getByTestId('submit-proof').click()
    await expect(page.getByTestId('feedback')).toContainText('n = 61')
    await page.getByRole('button', { name: 'Mudar de estratégia: refutar' }).click()
    for (const n of ['21', '161', '4001']) {
      await page.getByTestId('probe-input').fill(n)
      await page.getByTestId('probe-submit').click()
      await expect(page.getByTestId('feedback')).toContainText('Contraexemplo')
    }
    // escolha inicial errada + uma prova rejeitada = 2 erros → 1 engrenagem
    await expectResult(page, 1)
  })
})

test.describe('Oficina 3 — busca', () => {
  test('3.2: dividir ao meio vence o Duende com 5 aberturas', async ({ page }) => {
    await setup(page)
    await openLevel(page, '3-2')
    // Como o jogador: lê o intervalo possível ("possíveis: a a b") e abre a gaveta do meio.
    for (let k = 0; k < 6 && !(await page.getByTestId('result').isVisible()); k++) {
      const text = await page.getByTestId('interval').innerText()
      const m = /(\d+) a (\d+)/.exec(text)
      if (!m) break
      const mid = Math.floor((Number(m[1]) + Number(m[2])) / 2)
      await page.getByTestId(`drawer-${mid}`).click()
      await page.waitForTimeout(80)
    }
    await expectResult(page, 3)
    await expect(page.getByTestId('result')).toContainText('Suas aberturas')
  })

  test('3.2: varrer da esquerda estoura o orçamento', async ({ page }) => {
    await setup(page)
    await openLevel(page, '3-2')
    for (let k = 1; k <= 8; k++) await page.getByTestId(`drawer-${k}`).click()
    await expect(page.getByTestId('result')).toContainText('A lamparina apagou')
  })

  test('3.4: moeda falsa em 3 pesagens dividindo em terços', async ({ page }) => {
    await setup(page)
    await openLevel(page, '3-4')
    for (let round = 0; round < 3; round++) {
      await page.getByRole('button', { name: 'Esvaziar pratos' }).click()
      const suspects = await page.locator('.coin:not(.coin--genuine)').evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')!))
      const k = Math.ceil(suspects.length / 3)
      await page.getByTestId('tool-left').click()
      for (const id of suspects.slice(0, k)) await page.getByTestId(id).click()
      await page.getByTestId('tool-right').click()
      for (const id of suspects.slice(k, 2 * k)) await page.getByTestId(id).click()
      await page.getByTestId('weigh').click()
    }
    await expect(page.getByTestId('suspects')).toHaveText('Suspeitas: 1')
    await page.getByTestId('accuse-last').click()
    await expectResult(page, 3)
  })
})

test.describe('Oficina 4 — ordenação', () => {
  test('4.2: fusões equilibradas custam 17 pesagens', async ({ page }) => {
    await setup(page)
    await openLevel(page, '4-2')
    for (let m = 0; m < 7; m++) {
      const sizes = await page.locator('.shelf__size').allInnerTexts()
      const order = sizes.map((s, i) => ({ s: Number(s), i })).sort((a, b) => a.s - b.s || a.i - b.i)
      await page.getByTestId(`run-${order[0].i}`).click()
      await page.getByTestId(`run-${order[1].i}`).click()
      await page.getByTestId('merge').click()
      await page.waitForTimeout(60)
    }
    await expectResult(page, 3)
    await expect(page.getByTestId('result')).toContainText('17')
  })

  test('4.1: fusão à mão com previsão correta', async ({ page }) => {
    await setup(page)
    await openLevel(page, '4-1')
    await page.getByTestId('merge-predict-input').fill('7')
    await page.getByTestId('merge-predict-submit').click()
    for (let step = 0; step < 8; step++) {
      const weigh = page.getByTestId('weigh-heads')
      await weigh.click()
      const light = page.locator('.crate--light')
      if ((await light.count()) > 0) await light.first().click()
      else await page.locator('.crate--head').first().click()
    }
    await expectResult(page, 3)
  })
})

test.describe('Oficina 5 — gulosos', () => {
  test('5.2: troco ótimo em moedas de Além-Mar', async ({ page }) => {
    await setup(page)
    await openLevel(page, '5-2')
    const pay = async (coins: number[]) => {
      for (const c of coins) await page.getByTestId(`coin-value-${c}`).click()
      await page.getByTestId('deliver').click()
    }
    await pay([7, 7])
    await page.getByTestId('next-customer').click()
    await pay([7, 7, 7])
    await page.getByTestId('next-customer').click()
    await pay([10, 7, 7])
    await page.getByTestId('coins-finish').click()
    await expectResult(page, 3)
  })

  test('5.4: "menor duração" cai no dia 2; "termina mais cedo" resiste', async ({ page }) => {
    await setup(page)
    await openLevel(page, '5-4')
    await page.getByTestId('rule-shortest').click()
    await page.getByTestId('test-rule').click()
    await expect(page.getByTestId('feedback')).toContainText('Dia 2')
    await page.getByTestId('rule-earliest-finish').click()
    await page.getByTestId('test-rule').click()
    await expectResult(page, 2)
  })
})

test.describe('Oficina 6 — P e NP', () => {
  test('6.1: cofre pequeno com A↑ e C↑', async ({ page }) => {
    await setup(page)
    await openLevel(page, '6-1')
    await page.getByTestId('lever-A').click()
    await page.getByTestId('lever-C').click()
    await expectResult(page, 3)
  })

  test('6.2: cofre do tesouro pela dedução', async ({ page }) => {
    await setup(page)
    await openLevel(page, '6-2')
    for (const l of ['C', 'D', 'G', 'H']) await page.getByTestId(`lever-${l}`).click()
    await expectResult(page, 3)
  })

  test('6.3: certificados e o limite de 41 alavancas', async ({ page }) => {
    await setup(page)
    await openLevel(page, '6-3')
    await page.getByTestId('verify-1').click()
    await expect(page.getByTestId('feedback')).toContainText('válido')
    await page.getByTestId('verify-2').click()
    await expect(page.getByTestId('feedback')).toContainText('falso')
    await page.getByTestId('n-slider').fill('42')
    await page.getByTestId('submit-n').click()
    await expect(page.getByTestId('feedback')).toContainText('Passa de 1 hora')
    await page.getByTestId('n-slider').fill('41')
    await page.getByTestId('submit-n').click()
    await expectResult(page, 2)
  })
})
