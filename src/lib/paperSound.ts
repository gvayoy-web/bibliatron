let audioCtx: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx) audioCtx = new Ctx()
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => undefined)
  }
  return audioCtx
}

/**
 * Synthesizes a very soft, organic cotton-paper rustle (~170ms) offline
 * using filtered noise with a delicate envelope — zero external audio files.
 */
export function playPaperRustle(opening = true): void {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.(opening ? 8 : 5)
    }
    const ctx = getAudioContext()
    if (!ctx) return

    const duration = opening ? 0.17 : 0.12
    const sampleRate = ctx.sampleRate
    const frameCount = Math.floor(sampleRate * duration)
    const buffer = ctx.createBuffer(1, frameCount, sampleRate)
    const data = buffer.getChannelData(0)

    let lastOut = 0
    for (let i = 0; i < frameCount; i++) {
      const white = Math.random() * 2 - 1
      // Soft pink-ish texture
      lastOut = (lastOut + 0.04 * white) / 1.04
      const t = i / frameCount
      // Gentle paper slide envelope
      const env = Math.sin(Math.PI * Math.pow(t, opening ? 0.65 : 0.8)) * (1 - t * 0.25)
      data[i] = lastOut * env * 2.4
    }

    const source = ctx.createBufferSource()
    source.buffer = buffer

    const bandpass = ctx.createBiquadFilter()
    bandpass.type = 'bandpass'
    bandpass.frequency.setValueAtTime(opening ? 1350 : 980, ctx.currentTime)
    bandpass.frequency.linearRampToValueAtTime(
      opening ? 2450 : 720,
      ctx.currentTime + duration,
    )
    bandpass.Q.value = 1.1

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, ctx.currentTime)
    gain.gain.linearRampToValueAtTime(opening ? 0.08 : 0.055, ctx.currentTime + 0.025)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)

    source.connect(bandpass)
    bandpass.connect(gain)
    gain.connect(ctx.destination)
    source.start()
  } catch {
    // Audio playback is strictly optional and fails silently when blocked
  }
}
