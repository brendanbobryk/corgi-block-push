import { hz } from './synth.js'

// Root and three upper strings. Close voicings keep the little strums mellow.
const C = [48, 64, 67, 72]
const Am = [45, 60, 64, 67]
const Dm = [50, 60, 65, 69]
const G = [43, 59, 62, 65]
const F = [41, 60, 64, 69]
const Em = [40, 59, 62, 67]

// Each bar holds a chord and a melody in swung eighths. Zero leaves a rest.
const verse = [
  [C,  76, 0, 79, 81, 0, 79, 76],
  [Am, 0, 0, 72, 0, 0, 0, 69, 72],
  [Dm, 77, 0, 76, 0, 74, 0, 72],
  [G,  71, 74, 0, 0, 0, 0, 0, 74],
  [Em, 76, 0, 79, 83, 0, 79, 76],
  [Am, 0, 0, 81, 0, 0, 0, 79, 76],
  [Dm, 77, 0, 0, 76, 74, 0, 72],
  [G,  74, 0, 0, 0, 0, 0, 0, 71],
]
const bridge = [
  [F,  69, 0, 72, 0, 76, 77],
  [C,  0, 76, 0, 72, 0, 67],
  [F,  69, 0, 72, 0, 76, 77],
  [C,  0, 79, 0, 0, 0, 76],
  [Am, 81, 0, 76, 0, 72],
  [Em, 71, 0, 0, 67, 0, 0, 69],
  [Dm, 0, 0, 72, 0, 74, 0, 77],
  [G,  79],
]
const bars = [...verse, ...verse, ...bridge, ...verse]
const beat = 60 / 98
const picking = [1, 2, 3, 2]

function playBeat(note, time, tick) {
  const bar = Math.floor(tick / 4) % bars.length
  const count = tick % 4
  const notes = bars[bar]
  const chord = notes[0]
  const offbeat = time + beat * .57
  const sparse = bar >= 8 && bar < 16

  if (count % 2 === 0) {
    const bass = hz(chord[0] + (count === 2 ? 7 : 0))
    note(time, bass, .97, .083, 'bass', bass, .018)
    note(time, 123, .17, .038, 'sine', 63)
  } else {
    for (let i = 1; i < chord.length; i++) {
      note(time + (i - 1) * .017, hz(chord[i]), .61, .022, 'string')
    }
    note(time, 1750, .13, .036, 'noise', 800)
  }
  note(offbeat, 6000, .13, .014, 'noise', 4400, .023)

  // A quiet pair of bird calls in the gap just before the reprise.
  if (bar === 23 && count === 2) {
    note(time, 1640, .15, .012, 'sine', 2160, .035)
    note(time + .145, 1990, .18, .01, 'sine', 1490, .044)
  }

  // The second pass lets a lower, finger-picked part answer the mallet.
  if (sparse) {
    note(offbeat, hz(chord[picking[count]]), .82, .034, 'string')
    if (bar % 2 === 0) return
  }
  for (let i = 0; i < 2; i++) {
    const key = notes[1 + count * 2 + i]
    if (!key) continue
    const at = i ? offbeat : time
    const pitch = hz(key - (sparse ? 12 : 0))
    note(at, pitch, .92, i ? .036 : .047, 'mallet')
    note(at, pitch * 2.003, .18, .01)
    if (bar >= 24 && !i) note(at + .025, pitch / 2, .62, .024, 'string')
  }
}

export function createScore(ctx, channel) {
  let tick = 0
  let nextTime
  let delay = .025
  let timer = null

  // Only the lookahead runs on the main thread. The audio clock plays every note.
  function schedule() {
    const now = ctx.currentTime
    if (nextTime < now) nextTime = now + .015
    if (nextTime <= now + .2) {
      playBeat(channel.note, nextTime, tick++)
      nextTime += beat
    }
  }

  return function setPlaying(playing) {
    if (playing === (timer !== null)) return
    channel.mute(!playing)
    if (playing) {
      nextTime = ctx.currentTime + delay
      schedule()
      timer = setInterval(schedule, 100)
    } else {
      clearInterval(timer)
      timer = null
      // A note in the lookahead window may have been cancelled before it rang.
      if (nextTime - beat > ctx.currentTime) {
        nextTime -= beat
        tick--
      }
      delay = Math.max(.025, nextTime - ctx.currentTime)
    }
  }
}
