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
    pluck: wave(1, .52, .21, .09, .06, 0, .04),
    pick: wave(.3, .81, 1, .61, .2, .32, .36, .18, .08, .11),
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

    function track(source) {
      sources.add(source)
      source.onended = release
    }

    function sample(at, buffer, level, rate = 1) {
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.playbackRate.value = rate
      const gain = ctx.createGain()
      gain.gain.value = level
      source.connect(gain).connect(output)
      track(source)
      source.start(at)
    }

    function note(at, frequency, duration, level, timbre = 'sine', end = frequency, attack = .005) {
      // A bright string attack dies away before the body of the note.
      if (timbre === 'pluck') {
        note(at, frequency * 1.009, .26, level * .58, 'pick', frequency, .002)
      }
      const envelope = ctx.createGain()
      envelope.gain.setValueAtTime(0, at)
      envelope.gain.linearRampToValueAtTime(level, at + attack)
      if (timbre === 'pluck') {
        envelope.gain.exponentialRampToValueAtTime(level * .22, at + duration * .36)
      }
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
      track(source)
      if (timbre === 'noise') source.start(at, Math.random() * Math.max(0, noise.duration - duration))
      else source.start(at)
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

    return { note, sample, mute }
  }

  return { music: channel(.73, true), effects: channel(1) }
}
