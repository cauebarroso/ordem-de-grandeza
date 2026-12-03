import { useCallback, useEffect, useRef, useState } from 'react'

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  if (document.documentElement.dataset.motion === 'reduced') return true
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

interface Job {
  frames: number
  k: number
  delay: number
  onFrame: (k: number) => void
  onDone: () => void
}

/**
 * Executa uma animação quadro a quadro (com possibilidade de pular).
 * Com "reduzir animações", vai direto ao último quadro.
 */
export function useTicker() {
  const timer = useRef<number | undefined>(undefined)
  const job = useRef<Job | null>(null)
  const [running, setRunning] = useState(false)

  const finish = useCallback(() => {
    const j = job.current
    if (!j) return
    window.clearTimeout(timer.current)
    job.current = null
    if (j.frames > 0) j.onFrame(j.frames - 1)
    setRunning(false)
    j.onDone()
  }, [])

  const run = useCallback(
    (frames: number, delay: number, onFrame: (k: number) => void, onDone: () => void) => {
      window.clearTimeout(timer.current)
      const j: Job = { frames, k: 0, delay, onFrame, onDone }
      job.current = j
      setRunning(true)
      if (frames <= 0 || prefersReducedMotion()) {
        finish()
        return
      }
      const step = () => {
        if (job.current !== j) return
        j.onFrame(j.k)
        j.k++
        if (j.k >= j.frames) {
          job.current = null
          setRunning(false)
          j.onDone()
          return
        }
        timer.current = window.setTimeout(step, j.delay)
      }
      timer.current = window.setTimeout(step, 30)
    },
    [finish],
  )

  useEffect(
    () => () => {
      job.current = null
      window.clearTimeout(timer.current)
    },
    [],
  )

  return { running, run, skip: finish }
}

/** setTimeout que é cancelado automaticamente quando o componente desmonta. */
export function useLater() {
  const ids = useRef<number[]>([])
  useEffect(() => {
    const list = ids.current
    return () => list.forEach((id) => window.clearTimeout(id))
  }, [])
  return useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, prefersReducedMotion() ? Math.min(ms, 60) : ms)
    ids.current.push(id)
  }, [])
}
