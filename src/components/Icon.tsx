import { gearPath } from '../lib/gear'

export type IconName =
  | 'back'
  | 'next'
  | 'map'
  | 'hint'
  | 'book'
  | 'restart'
  | 'sound'
  | 'mute'
  | 'gear'
  | 'lock'
  | 'check'
  | 'cross'
  | 'play'
  | 'info'
  | 'settings'
  | 'seal'
  | 'loops'
  | 'court'
  | 'drawers'
  | 'scale'
  | 'coins'
  | 'vault'

const GEAR = gearPath(12, 12, 10.5, 7.6, 9, 3.2)

export function Icon({ name, size = 20, title }: { name: IconName; size?: number; title?: string }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': title ? undefined : true,
    role: title ? 'img' : undefined,
  }
  const t = title ? <title>{title}</title> : null
  switch (name) {
    case 'back':
      return <svg {...common}>{t}<path d="M15 5l-7 7 7 7" /><path d="M8 12h12" /></svg>
    case 'next':
      return <svg {...common}>{t}<path d="M9 5l7 7-7 7" /><path d="M16 12H4" /></svg>
    case 'map':
      return <svg {...common}>{t}<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" /><path d="M9 4v14M15 6v14" /></svg>
    case 'hint':
      return <svg {...common}>{t}<path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z" /></svg>
    case 'book':
      return <svg {...common}>{t}<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 19V5M8 7h7M8 11h7" /></svg>
    case 'restart':
      return <svg {...common}>{t}<path d="M4 12a8 8 0 1 0 2.4-5.7" /><path d="M4 4v5h5" /></svg>
    case 'sound':
      return <svg {...common}>{t}<path d="M4 10v4h4l5 4V6L8 10z" /><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /></svg>
    case 'mute':
      return <svg {...common}>{t}<path d="M4 10v4h4l5 4V6L8 10z" /><path d="M17 9l5 6M22 9l-5 6" /></svg>
    case 'gear':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden={title ? undefined : true} role={title ? 'img' : undefined}>
          {t}
          <path d={GEAR} fill="currentColor" fillRule="evenodd" />
        </svg>
      )
    case 'lock':
      return <svg {...common}>{t}<rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
    case 'check':
      return <svg {...common}>{t}<path d="M5 12.5l4.5 4.5L19 7" /></svg>
    case 'cross':
      return <svg {...common}>{t}<path d="M6 6l12 12M18 6L6 18" /></svg>
    case 'play':
      return <svg {...common}>{t}<path d="M7 4.5v15l12-7.5z" /></svg>
    case 'info':
      return <svg {...common}>{t}<circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" /></svg>
    case 'settings':
      return <svg {...common}>{t}<path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>
    case 'seal':
      return <svg {...common}>{t}<circle cx="12" cy="10" r="6" /><path d="M8.5 15L7 22l5-3 5 3-1.5-7" /></svg>
    case 'loops':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
          <path d={gearPath(9, 10, 7.2, 5.2, 8, 2)} fill="currentColor" fillRule="evenodd" />
          <path d={gearPath(17.2, 16.6, 5, 3.6, 7, 1.4)} fill="currentColor" fillRule="evenodd" opacity="0.75" />
        </svg>
      )
    case 'court':
      return <svg {...common}>{t}<path d="M3 20h18M5 20V9M19 20V9M9 20V9M15 20V9M2.5 9h19L12 3z" /></svg>
    case 'drawers':
      return <svg {...common}>{t}<rect x="4" y="3" width="16" height="18" rx="1.5" /><path d="M4 9h16M4 15h16M10.5 6h3M10.5 12h3M10.5 18h3" /></svg>
    case 'scale':
      return <svg {...common}>{t}<path d="M12 4v16M7 20h10M4 7h16" /><path d="M4 7l-2.5 6a2.5 2.5 0 0 0 5 0zM20 7l-2.5 6a2.5 2.5 0 0 0 5 0z" /></svg>
    case 'coins':
      return <svg {...common}>{t}<ellipse cx="9" cy="7" rx="6" ry="2.6" /><path d="M3 7v4c0 1.4 2.7 2.6 6 2.6s6-1.2 6-2.6V7" /><path d="M9 16.2c0 1.4 2.7 2.6 6 2.6s6-1.2 6-2.6v-4c0-1.4-2.7-2.6-6-2.6" /></svg>
    case 'vault':
      return <svg {...common}>{t}<rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="12" cy="12" r="5" /><path d="M12 7v2M12 15v2M7 12h2M15 12h2M3 8H1.5M3 16H1.5" /></svg>
  }
}
