/**
 * Efeitos sonoros sintetizados com Web Audio (nenhum arquivo de áudio).
 * Discretos de propósito: cliques mecânicos, sinos curtos.
 */
export type Sfx = 'tick' | 'clack' | 'open' | 'weigh' | 'coin' | 'lever' | 'good' | 'bad' | 'success' | 'fail'

let enabled = true
let ctx: AudioContext | null = null

export function setSoundEnabled(on: boolean): void {
  enabled = on
}

function audio(): AudioContext | null {
  if (!enabled) return null
  try {
    if (!ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctor) return null
      ctx = new Ctor()
    }
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function tone(a: AudioContext, freq: number, start: number, dur: number, type: OscillatorType, gain: number, glideTo?: number) {
  const osc = a.createOscillator()
  const g = a.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, start + dur)
  g.gain.setValueAtTime(0.0001, start)
  g.gain.exponentialRampToValueAtTime(gain, start + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  osc.connect(g).connect(a.destination)
  osc.start(start)
  osc.stop(start + dur + 0.02)
}

export function play(s: Sfx): void {
  const a = audio()
  if (!a) return
  const t = a.currentTime
  switch (s) {
    case 'tick':
      tone(a, 1800, t, 0.03, 'square', 0.025)
      break
    case 'clack':
      tone(a, 420, t, 0.05, 'triangle', 0.08, 260)
      break
    case 'open':
      tone(a, 300, t, 0.09, 'triangle', 0.07, 520)
      break
    case 'weigh':
      tone(a, 220, t, 0.16, 'sine', 0.09, 160)
      tone(a, 660, t + 0.02, 0.06, 'triangle', 0.03)
      break
    case 'coin':
      tone(a, 1320, t, 0.08, 'triangle', 0.05)
      tone(a, 1760, t + 0.04, 0.1, 'triangle', 0.04)
      break
    case 'lever':
      tone(a, 180, t, 0.07, 'square', 0.04, 120)
      break
    case 'good':
      tone(a, 660, t, 0.12, 'sine', 0.07)
      tone(a, 990, t + 0.07, 0.16, 'sine', 0.06)
      break
    case 'bad':
      tone(a, 200, t, 0.18, 'sawtooth', 0.035, 140)
      break
    case 'success':
      ;[523, 659, 784, 1047].forEach((f, k) => tone(a, f, t + k * 0.09, 0.28, 'sine', 0.06))
      break
    case 'fail':
      ;[392, 330, 262].forEach((f, k) => tone(a, f, t + k * 0.12, 0.25, 'triangle', 0.06))
      break
  }
}
