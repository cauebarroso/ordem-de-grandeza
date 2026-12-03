// Renomeia o build de arquivo único para um nome claro de entrega.
import { existsSync, renameSync, rmSync } from 'node:fs'

const from = 'release/index.html'
const to = 'release/ordem-de-grandeza.html'
if (!existsSync(from)) {
  console.error('release/index.html não encontrado — rode "vite build --mode single" antes.')
  process.exit(1)
}
if (existsSync(to)) rmSync(to)
renameSync(from, to)
console.log(`Pronto: ${to} (abra com duplo clique; funciona sem internet).`)
