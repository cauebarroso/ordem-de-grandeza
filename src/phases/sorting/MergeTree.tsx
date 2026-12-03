import type { PlanState, TreeNode } from './merge'

/** Árvore de fusões (a árvore de recursão da divisão e conquista, construída de baixo para cima). */
export function MergeTree({ state, highlight }: { state: PlanState; highlight?: number | null }) {
  const nodes = state.nodes
  // folhas na ordem das prateleiras atuais (cada subárvore fica contígua: sem cruzamentos)
  const leaves: number[] = []
  const visit = (id: number) => {
    const nd = nodes[id]
    if (nd.children) {
      visit(nd.children[0])
      visit(nd.children[1])
    } else leaves.push(id)
  }
  for (const r of state.runs) visit(r.id)

  const level: Record<number, number> = {}
  const lvl = (id: number): number => {
    if (level[id] !== undefined) return level[id]
    const nd = nodes[id]
    level[id] = nd.children ? 1 + Math.max(lvl(nd.children[0]), lvl(nd.children[1])) : 0
    return level[id]
  }
  const maxLevel = Math.max(0, ...state.runs.map((r) => lvl(r.id)))

  const W = 640
  const rowH = 52
  const H = 40 + rowH * Math.max(1, maxLevel) + 30
  const xs: Record<number, number> = {}
  const spacing = W / (leaves.length + 1)
  leaves.forEach((id, k) => (xs[id] = spacing * (k + 1)))
  const xOf = (id: number): number => {
    if (xs[id] !== undefined) return xs[id]
    const nd = nodes[id] as TreeNode
    xs[id] = (xOf(nd.children![0]) + xOf(nd.children![1])) / 2
    return xs[id]
  }
  const yOf = (id: number) => H - 28 - lvl(id) * rowH

  const all = Object.values(nodes).filter((nd) => {
    // só nós alcançáveis a partir das pilhas atuais
    let ok = false
    const has = (id: number): boolean => id === nd.id || (nodes[id].children ? has(nodes[id].children![0]) || has(nodes[id].children![1]) : false)
    for (const r of state.runs) if (has(r.id)) ok = true
    return ok
  })

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="tree" role="img" aria-label={`Árvore de fusões com ${state.merges} fusões`}>
      {all.map((nd) =>
        nd.children
          ? nd.children.map((c) => <line key={`${nd.id}-${c}`} x1={xOf(nd.id)} y1={yOf(nd.id)} x2={xOf(c)} y2={yOf(c)} className="tree__edge" />)
          : null,
      )}
      {all.map((nd) => (
        <g key={nd.id} transform={`translate(${xOf(nd.id)} ${yOf(nd.id)})`} className={`tree__node${nd.children ? ' tree__node--inner' : ''}${highlight === nd.id ? ' tree__node--hl' : ''}`}>
          <circle r={nd.children ? 17 : 14} />
          <text y="5" textAnchor="middle">
            {nd.size}
          </text>
          {nd.cost !== undefined && (
            <text y="-22" textAnchor="middle" className="tree__cost">
              +{nd.cost}
            </text>
          )}
        </g>
      ))}
    </svg>
  )
}
