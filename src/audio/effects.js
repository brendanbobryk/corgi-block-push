import { createArf } from './arf.js'
import { createGrassStep } from './grass.js'
import { hz } from './synth.js'

const vary = amount => 1 + (Math.random() * 2 - 1) * amount

export function createEffects(ctx, channel) {
  const { note, sample } = channel
  // Keep variations close enough in pitch that switching dogs is audible.
  const voices = [createArf(ctx, 476, .225), createArf(ctx, 487, .203), createArf(ctx, 465, .24)]
  const steps = Array.from({ length: 6 }, () => createGrassStep(ctx))
  const lastPlayed = new Map()
  let lastVoice = -1
  let lastBark = -1
  let paw = 0

  function bark(time, { gender, age } = {}) {
    // A tap on the wiggling pup can coincide with the scheduled victory bark.
    if (time - lastBark < .29) return
    lastBark = time
    lastVoice = (lastVoice + (Math.random() < .5 ? 1 : 2)) % voices.length
    // Rate shifts the resonances with the voice, giving puppies a shorter arf.
    const semitones = (gender === 'female' ? 1 : -1) + (age === 'puppy' ? 3.5 : 0)
    sample(time, voices[lastVoice], .23, 2 ** (semitones / 12) * vary(.018))
  }

  function chime(time, keys, spacing, volume) {
    keys.forEach((key, i) => {
      const at = time + i * spacing
      const pitch = hz(key)
      const last = i === keys.length - 1
      note(at, pitch, last ? .85 : .5, volume, 'mallet')
      note(at, pitch * 2.006, .2, volume * .19)
      if (last) note(at, pitch / 2, .66, volume * .45, 'pluck')
    })
  }

  // Short inharmonic resonances give the wooden buttons and crates a shared sound.
  function knock(t, pitch, level) {
    note(t, pitch, .16, level, 'sine', pitch * .95, .002)
    note(t, pitch * 1.61, .095, level * .52, 'sine', pitch * 1.58, .001)
    note(t, pitch * 4, .065, level * .61, 'noise', pitch * 3, .002)
  }

  function step(t) {
    // Alternate paws without repeating the same pair down a long path.
    paw = (paw + (Math.random() < .5 ? 1 : 3)) % steps.length
    sample(t, steps[paw], .039 * vary(.09), vary(.075))
  }

  const sounds = {
    bark,
    step,
    tap(t) {
      knock(t, 581 * vary(.065), .077)
    },
    push(t) {
      note(t, 580, .31, .105, 'noise', 1120, .05)
      note(t + .042, 1640, .19, .039, 'noise', 680, .024)
      knock(t + .11, 273 * vary(.08), .11)
    },
    blocked(t) {
      knock(t, 153, .096)
      knock(t + .052, 129, .057)
    },
    treat(t) {
      note(t, 2530, .075, .085, 'noise', 1560, .002)
      note(t + .031, 1450, .093, .08, 'noise', 820, .003)
      chime(t + .047, [76, 79, 84], .075, .068)
    },
    win(t, settings) {
      chime(t, [72, 76, 79, 84, 81, 84], .099, .083)
      for (const [i, key] of [48, 60, 64, 67].entries()) {
        note(t + .48 + i * .019, hz(key), 1.3, .056, 'pluck')
      }
      bark(t + .865, settings)
    },
    lose(t) {
      note(t, 650, .24, .14, 'noise', 200)
      note(t + .035, 182, .18, .085, 'bass', 255)
      note(t + .13, hz(64), .41, .076, 'pluck')
      note(t + .3, hz(60), .78, .081, 'pluck')
    },
    reset(t) {
      note(t, 540, .29, .067, 'noise', 2900, .079)
      chime(t, [60, 67, 72], .053, .057)
    },
    badge(t) {
      chime(t, [79, 83, 86], .073, .047)
    },
    hint(t) {
      chime(t, [79, 88], .14, .058)
    },
  }

  // Ignore repeated inputs while a longer call is still sounding.
  return (name, settings) => {
    const now = ctx.currentTime
    const cooldown = name === 'blocked' ? .14 : .045
    if (now - (lastPlayed.get(name) ?? -1) < cooldown) return
    lastPlayed.set(name, now)
    sounds[name]?.(now + .004, settings)
  }
}
