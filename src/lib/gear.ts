/** Caminho SVG de uma engrenagem (com furo central opcional; use fill-rule="evenodd"). */
export function gearPath(cx: number, cy: number, R: number, r: number, teeth: number, hole = 0): string {
  const step = (Math.PI * 2) / teeth
  const tip = step * 0.2
  const base = step * 0.3
  const pt = (a: number, rad: number) => `${(cx + rad * Math.cos(a)).toFixed(2)} ${(cy + rad * Math.sin(a)).toFixed(2)}`
  let d = `M ${pt(-base - Math.PI / 2, r)}`
  for (let i = 0; i < teeth; i++) {
    const a = i * step - Math.PI / 2
    d += ` L ${pt(a - tip, R)} L ${pt(a + tip, R)} L ${pt(a + base, r)}`
    d += ` A ${r} ${r} 0 0 1 ${pt(a + step - base, r)}`
  }
  d += ' Z'
  if (hole > 0) {
    d += ` M ${cx + hole} ${cy} A ${hole} ${hole} 0 1 0 ${cx - hole} ${cy} A ${hole} ${hole} 0 1 0 ${cx + hole} ${cy} Z`
  }
  return d
}
