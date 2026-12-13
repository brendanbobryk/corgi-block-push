// Render once per variation. A short, low thump and a few softer brushes
// of grass share the same contact, with the last blades lifting a little later.
export function createGrassStep(ctx) {
  const rate = ctx.sampleRate
  const buffer = ctx.createBuffer(1, Math.round(rate * .15), rate)
  const data = buffer.getChannelData(0)
  const bend = .03 + Math.random() * .018
  const lift = .081 + Math.random() * .019
  const pulse = (t, width) => Math.max(0, 1 - Math.abs(t) / width)

  // Smooth the noise in stages to roll off the scratchy high frequencies.
  function lowpass(hz) {
    const k = 1 - Math.exp(-2 * Math.PI * hz / rate)
    let value = 0
    return input => {
      value += k * (input - value)
      return value
    }
  }
  const first = lowpass(1150), second = lowpass(1150), third = lowpass(1150)
  const pad = lowpass(340), body = lowpass(340), rumble = lowpass(140)
  let peak = .001
  for (let i = 0; i < data.length; i++) {
    const t = i / rate
    const blades = third(second(first(Math.random() * 2 - 1)))
    const soft = pad(blades)
    const weight = body(soft)
    const contact = Math.min(1, t / .016) * Math.exp(-t / .024) * Math.min(1, (.15 - t) / .02)
    const rustle = .6 * pulse(t - .018, .018) + pulse(t - bend, .027) + .5 * pulse(t - lift, .043)
    data[i] = 2 * (weight - rumble(weight)) * contact + .32 * (blades - soft) * rustle
    peak = Math.max(peak, Math.abs(data[i]))
  }
  for (let i = 0; i < data.length; i++) data[i] /= peak
  return buffer
}
