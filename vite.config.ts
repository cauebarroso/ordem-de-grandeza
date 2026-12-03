import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { defineConfig } from 'vitest/config'

// Modo "single": gera um único HTML autocontido (JS, CSS e fontes embutidos),
// que abre direto no navegador, sem servidor e sem internet.
export default defineConfig(({ mode }) => {
  const single = mode === 'single'
  return {
    base: './',
    plugins: single ? [react(), viteSingleFile()] : [react()],
    build: single
      ? { outDir: 'release', emptyOutDir: true, assetsInlineLimit: 100_000_000 }
      : { outDir: 'dist' },
    test: {
      environment: 'node',
      include: ['src/**/*.test.ts'],
    },
  }
})
