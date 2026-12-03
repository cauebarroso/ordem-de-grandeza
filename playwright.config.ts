import { defineConfig } from '@playwright/test'

/**
 * Testes ponta a ponta. Por padrão usam o Google Chrome instalado (channel "chrome").
 * Para usar o Chromium do Playwright: `npx playwright install chromium` e PW_CHANNEL=chromium.
 */
const channel = process.env.PW_CHANNEL === 'chromium' ? undefined : (process.env.PW_CHANNEL ?? 'chrome')

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  expect: { timeout: 8_000 },
  fullyParallel: true,
  workers: 3,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:5173/',
    channel,
    viewport: { width: 1280, height: 720 },
    trace: 'off',
  },
  webServer: {
    command: 'npx vite --port 5173 --strictPort --host 127.0.0.1',
    url: 'http://127.0.0.1:5173/',
    reuseExistingServer: true,
    timeout: 60_000,
  },
})
