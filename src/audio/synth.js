// A small palette of harmonics shared by the score and its musical cues.
export const hz = midi => 440 * 2 ** ((midi - 69) / 12)

export function createSynth(ctx) {
  function wave(...harmonics) {
    return ctx.createPeriodicWave(new Float32Array(harmonics.length + 1), [0, ...harmonics])
  }

  const waves = {
    bass: wave(1, .54, .19, .05),
    string: wave(1, .37, .16, .12, .04, .05),
    mallet: wave(1, .06, 0, .18, 0, .03),
    reed: wave(.35, .65, 1, .55, .22, .1, .18, .08),
  }
  const noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1

  // Keep a little headroom for overlapping gestures and fanfares.
  const master = ctx.createDynamicsCompressor()
  master.threshold.value = -10
  master.ratio.value = 5
  master.knee.value = 8
  master.connect(ctx.destination)

  function channel(volume, echo = false) {
    const output = ctx.createGain()
    output.gain.value = volume
    output.connect(master)
    if (echo) {
      // Short, quiet stereo reflections with no feedback loop.
      for (const [time, pan] of [[.113, -.6], [.187, .6]]) {
        const delay = ctx.createDelay(.2)
        delay.delayTime.value = time
        const side = ctx.createStereoPanner()
        side.pan.value = pan
        const send = ctx.createGain()
        send.gain.value = .11
        output.connect(delay).connect(side).connect(send).connect(master)
      }
    }

    const sources = new Set()
    const release = event => sources.delete(event.target)

    function note(at, frequency, duration, level, timbre = 'sine', end = frequency, attack = .005) {
      const envelope = ctx.createGain()
      envelope.gain.setValueAtTime(0, at)
      envelope.gain.linearRampToValueAtTime(level, at + attack)
      envelope.gain.exponentialRampToValueAtTime(.0001, at + duration)
      envelope.connect(output)

      let source, pitch
      if (timbre === 'noise') {
        source = ctx.createBufferSource()
        source.buffer = noise
        const filter = ctx.createBiquadFilter()
        filter.type = 'bandpass'
        filter.Q.value = .8
        source.connect(filter).connect(envelope)
        pitch = filter.frequency
      } else {
        source = ctx.createOscillator()
        if (waves[timbre]) source.setPeriodicWave(waves[timbre])
        source.connect(envelope)
        pitch = source.frequency
      }
      pitch.setValueAtTime(frequency, at)
      if (frequency !== end) pitch.exponentialRampToValueAtTime(end, at + duration * .7)
      sources.add(source)
      source.onended = release
      source.start(at)
      source.stop(at + duration)
    }

    // Cancel scheduled notes as well as those already playing.
    let muted = false
    function mute(value) {
      if (muted === value) return
      muted = value
      const now = ctx.currentTime
      output.gain.setTargetAtTime(value ? 0 : volume, now, .006)
      if (value) for (const source of sources) source.stop(now + .03)
    }

    return { note, mute }
  }

  return { music: channel(.73, true), effects: channel(1) }
}
