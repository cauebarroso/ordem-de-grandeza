import { useMemo, useRef, useState, type PointerEvent } from 'react'
import { fmtDec, fmtInt } from '../../lib/format'
import { toNumber, type Rational } from '../../lib/rational'
import { compareScaled, evaluate, type AsymFn } from './fn'

export interface Bound {
  c: Rational
  side: 'upper' | 'lower'
  label: string
}

interface Props {
  f: AsymFn
  g: AsymFn
  bounds: Bound[]
  n0: number | null
  maxN: number
  marker?: { n: number; label: string; tone: 'bad' | 'good' } | null
}

const W = 760
const H = 320
const M = { l: 66, r: 104, t: 18, b: 46 }
const PW = W - M.l - M.r
const PH = H - M.t - M.b

function niceStep(max: number, count = 5): number {
  const raw = max / count
  const p = 10 ** Math.floor(Math.log10(raw))
  const m = raw / p
  const nice = m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10
  return nice * p
}

function ticks(max: number, count = 5, min = 0): number[] {
  const step = niceStep(max - min, count)
  const out: number[] = []
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) out.push(v)
  return out
}

function fmtAxis(v: number): string {
  if (Math.abs(v) >= 1e6) return `${fmtDec(v / 1e6, 1)} mi`
  return Number.isInteger(v) ? fmtInt(v) : fmtDec(v, 2)
}

/** Amostras inteiras de n na janela [1, maxN]. */
function samples(maxN: number): number[] {
  if (maxN <= 160) return Array.from({ length: maxN }, (_, k) => k + 1)
  const out = new Set<number>()
  for (let k = 0; k <= 320; k++) out.add(Math.max(1, Math.round(1 + ((maxN - 1) * k) / 320)))
  return [...out].sort((a, b) => a - b)
}

export function GrowthChart({ f, g, bounds, n0, maxN, marker }: Props) {
  const [hover, setHover] = useState<number | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  const data = useMemo(() => {
    const ns = samples(maxN)
    const rows = ns.map((n) => {
      const fv = evaluate(f, n).approx
      const gv = evaluate(g, n).approx
      const bvals = bounds.map((b) => toNumber(b.c) * gv)
      const bad = n0 !== null && n >= n0 && bounds.some((b) => {
        const k = compareScaled(f, b.c, g, n)
        return b.side === 'upper' ? k > 0 : k < 0
      })
      return { n, fv, gv, bvals, bad }
    })
    const fMax = Math.max(...rows.map((r) => r.fv), 1)
    const bMax = bounds.length ? Math.max(...rows.flatMap((r) => r.bvals)) : 0
    const yMax = 1.12 * Math.max(fMax, Math.min(bMax, 2.2 * fMax))
    return { rows, yMax }
  }, [f, g, bounds, n0, maxN])

  const x = (n: number) => M.l + ((n - 1) / Math.max(1, maxN - 1)) * PW
  const y = (v: number) => M.t + PH - (Math.min(Math.max(v, 0), data.yMax * 1.5) / data.yMax) * PH
  const line = (vals: number[]) => data.rows.map((r, k) => `${k === 0 ? 'M' : 'L'}${x(r.n).toFixed(1)} ${y(vals[k]).toFixed(1)}`).join(' ')

  const fPath = line(data.rows.map((r) => r.fv))
  const bPaths = bounds.map((_, bi) => line(data.rows.map((r) => r.bvals[bi])))
  const xt = ticks(maxN, 6, 0).filter((v) => v >= 1 || v === 0).map((v) => Math.max(1, v))
  const yt = ticks(data.yMax, 5)

  // faixas de violação (n ≥ n₀ onde alguma desigualdade falha)
  const badRuns: [number, number][] = []
  data.rows.forEach((r, k) => {
    if (!r.bad) return
    const last = badRuns[badRuns.length - 1]
    if (last && k > 0 && data.rows[k - 1].bad) last[1] = r.n
    else badRuns.push([r.n, r.n])
  })

  // rótulos diretos à direita, sem colisão
  const lastRow = data.rows[data.rows.length - 1]
  const labels = [
    { text: 'f(n)', y: y(lastRow.fv), cls: 'chart__lab--f' },
    ...bounds.map((b, bi) => ({ text: b.label, y: y(lastRow.bvals[bi]), cls: b.side === 'upper' ? 'chart__lab--up' : 'chart__lab--low' })),
  ].sort((a, b) => a.y - b.y)
  for (let k = 1; k < labels.length; k++) if (labels[k].y - labels[k - 1].y < 18) labels[k].y = labels[k - 1].y + 18

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    const px = ((e.clientX - rect.left) / rect.width) * W
    if (px < M.l - 4 || px > M.l + PW + 4) return setHover(null)
    const n = Math.round(1 + ((px - M.l) / PW) * (maxN - 1))
    setHover(Math.min(maxN, Math.max(1, n)))
  }

  const hv = hover !== null ? { n: hover, fv: evaluate(f, hover).approx, gv: evaluate(g, hover).approx } : null
  const dots = maxN <= 80 ? data.rows.filter((r) => r.bad) : []

  return (
    <div className="chart" data-testid="growth-chart">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="chart__svg"
        role="img"
        aria-label={`Gráfico de f(n) = ${f.label} e dos limites, para n de 1 a ${maxN}`}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <clipPath id="plot-clip">
            <rect x={M.l} y={M.t - 2} width={PW + 2} height={PH + 4} />
          </clipPath>
        </defs>
        {/* grade recessiva */}
        {yt.map((v) => (
          <g key={`y${v}`}>
            <line x1={M.l} x2={M.l + PW} y1={y(v)} y2={y(v)} className="chart__grid" />
            <text x={M.l - 8} y={y(v) + 4} textAnchor="end" className="chart__tick">
              {fmtAxis(v)}
            </text>
          </g>
        ))}
        {xt.map((v) => (
          <text key={`x${v}`} x={x(v)} y={M.t + PH + 18} textAnchor="middle" className="chart__tick">
            {fmtAxis(v)}
          </text>
        ))}
        <line x1={M.l} x2={M.l + PW} y1={M.t + PH} y2={M.t + PH} className="chart__axis" />
        <line x1={M.l} x2={M.l} y1={M.t} y2={M.t + PH} className="chart__axis" />
        <text x={M.l + PW / 2} y={H - 6} textAnchor="middle" className="chart__axis-label">
          n (tamanho da entrada)
        </text>
        <text x={14} y={M.t + PH / 2} textAnchor="middle" className="chart__axis-label" transform={`rotate(-90 14 ${M.t + PH / 2})`}>
          operações
        </text>

        {/* região n ≥ n₀ */}
        {n0 !== null && n0 <= maxN && (
          <g>
            <rect x={x(n0)} y={M.t} width={M.l + PW - x(n0)} height={PH} className="chart__region" />
            <line x1={x(n0)} x2={x(n0)} y1={M.t} y2={M.t + PH} className="chart__n0" />
            <text x={x(n0) + 6} y={M.t + 14} className="chart__n0-label">
              n₀ = {fmtInt(n0)}
            </text>
          </g>
        )}

        <g clipPath="url(#plot-clip)">
          {bPaths.map((d, bi) => (
            <path key={bi} d={d} className={bounds[bi].side === 'upper' ? 'chart__bound chart__bound--up' : 'chart__bound chart__bound--low'} />
          ))}
          <path d={fPath} className="chart__f" />
          {dots.map((r) => (
            <circle key={r.n} cx={x(r.n)} cy={y(r.fv)} r={4.5} className="chart__bad-dot" />
          ))}
        </g>

        {/* faixa de violação sob o eixo */}
        {badRuns.map(([a, b]) => (
          <rect key={a} x={x(a) - 3} y={M.t + PH + 2} width={Math.max(6, x(b) - x(a) + 6)} height={6} rx={2} className="chart__bad-run" />
        ))}

        {/* rótulos diretos */}
        {labels.map((l) => (
          <text key={l.text} x={M.l + PW + 8} y={Math.min(Math.max(l.y, M.t + 10), M.t + PH) + 4} className={`chart__lab ${l.cls}`}>
            {l.text}
          </text>
        ))}

        {marker && marker.n <= maxN && (
          <g className={`chart__marker chart__marker--${marker.tone}`}>
            <line x1={x(marker.n)} x2={x(marker.n)} y1={M.t} y2={M.t + PH} />
            <circle cx={x(marker.n)} cy={y(evaluate(f, marker.n).approx)} r={7} />
            <text x={Math.min(x(marker.n) + 8, M.l + PW - 150)} y={M.t + 32}>
              {marker.label}
            </text>
          </g>
        )}

        {hv && (
          <g className="chart__hover" pointerEvents="none">
            <line x1={x(hv.n)} x2={x(hv.n)} y1={M.t} y2={M.t + PH} />
            <circle cx={x(hv.n)} cy={y(hv.fv)} r={4.5} />
          </g>
        )}
      </svg>
      {hv && (
        <div className="chart__tip" style={{ left: `${(x(hv.n) / W) * 100}%` }} data-testid="chart-tip">
          <strong>n = {fmtInt(hv.n)}</strong>
          <span>f(n) = {fmtDec(hv.fv, 2)}</span>
          {bounds.map((b) => {
            const bv = toNumber(b.c) * hv.gv
            const k = compareScaled(f, b.c, g, hv.n)
            const ok = b.side === 'upper' ? k <= 0 : k >= 0
            return (
              <span key={b.label} className={ok ? 'good' : 'bad'}>
                {b.label} = {fmtDec(bv, 2)} {ok ? '✔' : '✘'}
              </span>
            )
          })}
        </div>
      )}
      <div className="chart__legend" aria-hidden>
        <span className="chart__key chart__key--f">f(n) = {f.label}</span>
        {bounds.map((b) => (
          <span key={b.label} className={`chart__key ${b.side === 'upper' ? 'chart__key--up' : 'chart__key--low'}`}>
            {b.label}
          </span>
        ))}
        {n0 !== null && <span className="chart__key chart__key--bad">viola a partir de n₀</span>}
      </div>
    </div>
  )
}
