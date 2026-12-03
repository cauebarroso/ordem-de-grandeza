const SUP: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '-': '⁻',
}

export function superscript(text: string | number): string {
  return String(text)
    .split('')
    .map((ch) => SUP[ch] ?? ch)
    .join('')
}

/** Inteiro com separador de milhar pt-BR: 1234567 → "1.234.567". */
export function fmtInt(n: number | bigint): string {
  return typeof n === 'bigint' ? n.toLocaleString('pt-BR') : Math.round(n).toLocaleString('pt-BR')
}

/** Decimal pt-BR com até `digits` casas, sem zeros à direita: 2.5 → "2,5". */
export function fmtDec(x: number, digits = 2): string {
  if (!Number.isFinite(x)) return x > 0 ? '∞' : '−∞'
  return x.toLocaleString('pt-BR', { maximumFractionDigits: digits, minimumFractionDigits: 0 })
}

/** Notação científica legível: 1.27e30 → "1,27 × 10³⁰". Números pequenos ficam por extenso. */
export function fmtSci(x: number, digits = 2): string {
  if (!Number.isFinite(x)) return '∞'
  if (Math.abs(x) < 1e6) return fmtDec(x, digits)
  let e = Math.floor(Math.log10(Math.abs(x)))
  let m = x / 10 ** e
  if (Number(m.toFixed(digits)) >= 10) {
    m /= 10
    e += 1
  }
  return `${fmtDec(m, digits)} × 10${superscript(e)}`
}

/** Número grande: por extenso até 1 milhão, científico acima. */
export function fmtBig(x: number): string {
  return Math.abs(x) < 1e6 ? fmtInt(x) : fmtSci(x)
}

/** Duração legível em pt-BR a partir de segundos. */
export function fmtDuration(seconds: number): string {
  if (!Number.isFinite(seconds)) return '∞'
  if (seconds < 1e-6) return `${fmtDec(seconds * 1e9, 1)} ns`
  if (seconds < 1e-3) return `${fmtDec(seconds * 1e6, 1)} µs`
  if (seconds < 1) return `${fmtDec(seconds * 1e3, 1)} ms`
  if (seconds < 60) return `${fmtDec(seconds, 1)} s`
  if (seconds < 3600) return `${fmtDec(seconds / 60, 1)} min`
  if (seconds < 86400) return `${fmtDec(seconds / 3600, 1)} h`
  const days = seconds / 86400
  if (days < 365.25) return `${fmtDec(days, 1)} dias`
  const years = days / 365.25
  return years < 1e6 ? `${fmtDec(years, 1)} anos` : `${fmtSci(years)} anos`
}

export function plural(n: number, one: string, many: string): string {
  return `${fmtInt(n)} ${n === 1 ? one : many}`
}

/** Lista em português: ['Ana', 'Bia', 'Caio'] → "Ana, Bia e Caio". */
export function listPt(items: readonly string[]): string {
  const head = items.slice(0, -1).join(', ')
  const last = items.slice(-1).join('')
  return head ? `${head} e ${last}` : last
}
