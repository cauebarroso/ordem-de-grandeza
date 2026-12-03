import { useEffect, useId, useRef, type ReactNode } from 'react'

interface ModalProps {
  title: ReactNode
  eyebrow?: ReactNode
  children: ReactNode
  footer?: ReactNode
  onClose?: () => void
  wide?: boolean
  testId?: string
}

export function Modal({ title, eyebrow, children, footer, onClose, wide, testId }: ModalProps) {
  const id = useId()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    const first = ref.current?.querySelector<HTMLElement>('.modal__footer .btn--primary, .modal__footer .btn, button')
    first?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) onClose()
      if (e.key === 'Tab' && ref.current) {
        const items = ref.current.querySelectorAll<HTMLElement>('button:not(:disabled), input, [tabindex="0"]')
        if (items.length === 0) return
        const a = items[0]
        const z = items[items.length - 1]
        if (e.shiftKey && document.activeElement === a) {
          z.focus()
          e.preventDefault()
        } else if (!e.shiftKey && document.activeElement === z) {
          a.focus()
          e.preventDefault()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      prev?.focus?.()
    }
  }, [onClose])

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div ref={ref} className={`modal${wide ? ' modal--wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby={id} data-testid={testId}>
        <div className="modal__header">
          {eyebrow && <div className="eyebrow">{eyebrow}</div>}
          <h2 id={id} style={{ fontSize: 28 }}>
            {title}
          </h2>
        </div>
        <div className="modal__body">{children}</div>
        {footer && <div className="modal__footer">{footer}</div>}
      </div>
    </div>
  )
}
