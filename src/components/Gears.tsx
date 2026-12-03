import { Icon } from './Icon'

export function Gears({ value, size = 22, animate = false, max = 3 }: { value: number; size?: number; animate?: boolean; max?: number }) {
  return (
    <span className={`gears${animate ? ' gears--animate' : ''}`} role="img" aria-label={`${value} de ${max} engrenagens`}>
      {Array.from({ length: max }, (_, k) => (
        <span key={k} className={`gears__g${k < value ? ' gears__g--on' : ''}`}>
          <Icon name="gear" size={size} />
        </span>
      ))}
    </span>
  )
}
