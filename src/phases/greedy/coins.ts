/** Troco: estratégia gulosa e ótimo por programação dinâmica. */

/** Guloso: repete "a maior moeda que cabe no restante". Devolve as moedas usadas. */
export function greedyChange(coins: readonly number[], amount: number): number[] {
  const desc = [...coins].sort((a, b) => b - a)
  const used: number[] = []
  let rest = amount
  for (const c of desc) {
    while (rest >= c) {
      used.push(c)
      rest -= c
    }
  }
  if (rest !== 0) throw new Error('sistema sem moeda de 1: troco impossível')
  return used
}

export interface ChangeTable {
  /** M[v] = menor número de moedas para v. */
  min: number[]
  /** Moeda escolhida na última etapa para atingir M[v]. */
  pick: number[]
}

/** Programação dinâmica: M[0] = 0; M[v] = 1 + min{ M[v − m] : m ≤ v }. Custo Θ(v·k). */
export function changeTable(coins: readonly number[], amount: number): ChangeTable {
  const min = Array.from({ length: amount + 1 }, () => Infinity)
  const pick = Array.from({ length: amount + 1 }, () => 0)
  min[0] = 0
  const asc = [...coins].sort((a, b) => a - b)
  for (let v = 1; v <= amount; v++) {
    for (const m of asc) {
      if (m > v) break
      if (min[v - m] + 1 < min[v] || (min[v - m] + 1 === min[v] && m > pick[v])) {
        min[v] = min[v - m] + 1
        pick[v] = m
      }
    }
  }
  return { min, pick }
}

export function optimalChange(coins: readonly number[], amount: number): number[] {
  const { pick } = changeTable(coins, amount)
  const used: number[] = []
  for (let v = amount; v > 0; v -= pick[v]) used.push(pick[v])
  return used.sort((a, b) => b - a)
}

export function sumOf(xs: readonly number[]): number {
  return xs.reduce((a, b) => a + b, 0)
}

/** Agrupa moedas iguais para exibição: [10,10,1] → "2 × 10 + 1 × 1". */
export function describeCoins(xs: readonly number[]): string {
  const counts = new Map<number, number>()
  for (const x of [...xs].sort((a, b) => b - a)) counts.set(x, (counts.get(x) ?? 0) + 1)
  return [...counts.entries()].map(([c, k]) => (k === 1 ? `${c}` : `${k}×${c}`)).join(' + ')
}
