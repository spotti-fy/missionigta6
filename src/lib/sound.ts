/** Effetti sonori sintetizzati con Web Audio (nessun file audio, nessun asset di terzi). */
let ctx: AudioContext | null = null

function audio(): AudioContext | null {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function tone(ac: AudioContext, freq: number, start: number, dur: number, type: OscillatorType, gain = 0.15) {
  const o = ac.createOscillator()
  const g = ac.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, ac.currentTime + start)
  g.gain.setValueAtTime(0, ac.currentTime + start)
  g.gain.linearRampToValueAtTime(gain, ac.currentTime + start + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur)
  o.connect(g).connect(ac.destination)
  o.start(ac.currentTime + start)
  o.stop(ac.currentTime + start + dur + 0.05)
}

/** Arpeggio trionfale breve. */
export function playMissionPassed() {
  const ac = audio()
  if (!ac) return
  ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(ac, f, i * 0.12, 0.5, 'triangle'))
  tone(ac, 1046.5, 0.5, 1.1, 'sine', 0.12)
}

/** Glissando cupo verso il basso. */
export function playWasted() {
  const ac = audio()
  if (!ac) return
  const o = ac.createOscillator()
  const g = ac.createGain()
  o.type = 'sawtooth'
  o.frequency.setValueAtTime(220, ac.currentTime)
  o.frequency.exponentialRampToValueAtTime(55, ac.currentTime + 1.4)
  g.gain.setValueAtTime(0.12, ac.currentTime)
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 1.6)
  o.connect(g).connect(ac.destination)
  o.start()
  o.stop(ac.currentTime + 1.7)
}
