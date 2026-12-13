// A short burst of uneven vocal pulses through a closing mouth. Render once
// per voice so tapping the dog only schedules a buffer on the audio clock.
export function createArf(ctx, pitch, length) {
  const rate = ctx.sampleRate
  const buffer = ctx.createBuffer(1, Math.ceil(rate * (length + .18)), rate)
  const samples = buffer.getChannelData(0)
  const random = () => Math.random() * 2 - 1

  function resonance(width) {
    const r = Math.exp(-Math.PI * width / rate)
    let a = 0, b = 0
    return (input, center) => {
      const coef = 2 * Math.PI * center / rate
      const next = input + 2 * r * Math.cos(coef) * a - r * r * b
      b = a
      a = next
      return next * (1 - r) * Math.sin(coef)
    }
  }

  const chest = resonance(285)
  const throat = resonance(350)
  const mouth = resonance(530)
  const air = resonance(1400)
  let phase = 0, jitter = 0, strength = 1, peak = 0
  for (let i = 0; i < length * rate; i++) {
    const t = i / rate / length
    const open = Math.min(1, t * 4.6) * Math.min(1, Math.max(0, 1 - (t - .295) * 2))
    const edge = 1 - open
    const f0 = pitch * (.62 + .45 * open + .046 * Math.sin(16 * t) + jitter)
    phase += f0 / rate
    if (phase >= 1) {
      phase--
      jitter = random() * (.03 + .11 * edge)
      strength = 1 + random() * .25
    }
    const pulse = Math.exp(-24 * phase) * strength * Math.min(1, Math.max(0, (.76 - t) * 4))
    const breath = random() * (.037 + edge * .134)
    const voice = pulse + breath
    const body = chest(voice, 560 + 525 * open) + .74 * throat(voice, 1160 + 580 * open)
    const rasp = .38 * mouth(voice, 2410 + 710 * open) + (.12 + .5 * edge) * air(breath, 3640)
    const env = Math.min(1, t * 10) * Math.exp(-1.92 * t) * Math.min(1, (1 - t) * 3.5)
    samples[i] = Math.tanh((body + rasp) * 4.1) * env
    peak = Math.max(peak, Math.abs(samples[i]))
  }
  for (let i = 0; i < samples.length; i++) samples[i] /= peak
  // A few quiet early reflections give the tail space to fall away.
  for (const [ms, level] of [[13, .17], [26, .13], [51, .08], [86, .05]]) {
    const lag = Math.round(ms * rate / 1000)
    for (let i = samples.length - 1; i >= lag; i--) samples[i] += samples[i - lag] * level
  }
  return buffer
}
