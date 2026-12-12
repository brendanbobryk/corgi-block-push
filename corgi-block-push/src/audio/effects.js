import { hz } from './synth.js'

export function createEffects(ctx, channel) {
  const { note } = channel
  let paw = 1
  const lastPlayed = new Map()

  function chime(time, keys, spacing, volume = .085) {
    keys.forEach((key, i) => {
      const at = time + i * spacing
      note(at, hz(key), .62, volume, 'mallet')
      note(at, hz(key) * 2.01, .27, volume * .22)
    })
  }

  // A short voiced "ruff" with a breathy tail and a slight upward catch.
  function bark(time, pitch) {
    note(time, pitch * .73, .055, .13, 'reed', pitch, .024)
    note(time + .025, pitch, .2, .14, 'reed', pitch * .56, .018)
    note(time + .02, 2160, .23, .14, 'noise', 480, .03)
  }

  function step(time) {
    paw = -paw
    note(time, 275 + paw * 25, .095, .09, 'bass', 125)
    note(time, 1650 + paw * 150, .15, .067, 'noise', 830)
    note(time + .046, 850, .07, .038, 'noise', 540)
  }

  const sounds = {
    tap(t) {
      note(t, 820, .09, .08, 'mallet', 545)
      note(t, 360, .07, .07, 'sine', 275)
    },
    step,
    push(t) {
      step(t)
      note(t, 550, .26, .17, 'noise', 1510, .064)
      note(t + .08, 178, .19, .13, 'string', 99)
      note(t + .09, 329, .13, .048, 'mallet', 310)
    },
    blocked(t) {
      note(t, 195, .17, .13, 'bass', 103)
      note(t + .03, 400, .12, .04, 'string', 240)
    },
    treat(t) {
      chime(t, [76, 79, 84], .068)
      note(t, 540, .15, .066, 'sine', 1080)
    },
    win(t) {
      chime(t, [72, 76, 79, 84, 81, 84], .105, .105)
      for (const key of [48, 60, 64, 67]) note(t + .525, hz(key), 1.28, .06, 'string')
      bark(t + .85, 390)
    },
    lose(t) {
      note(t, 480, .26, .17, 'noise', 195)
      note(t, 270, .17, .1, 'bass', 125)
      note(t + .09, 357, .15, .095, 'bass', 185)
      note(t + .25, 460, .65, .09, 'string', 233, .07)
    },
    undo(t) {
      note(t, 830, .19, .085, 'sine', 392, .024)
      note(t + .073, 523, .18, .055, 'mallet', 330)
    },
    reset(t) {
      note(t, 510, .28, .08, 'noise', 3300, .09)
      chime(t, [60, 67, 72], .055, .068)
    },
    hint(t) {
      chime(t, [79, 88], .14, .069)
    },
    bark(t) {
      bark(t, 350 + Math.random() * 45)
      bark(t + .185, 333)
    },
  }

  // Held keys should sound like footsteps, not a stack of simultaneous cues.
  return name => {
    const now = ctx.currentTime
    const cooldown = name === 'blocked' ? .14 : .045
    if (now - (lastPlayed.get(name) ?? -1) < cooldown) return
    lastPlayed.set(name, now)
    sounds[name]?.(now + .004)
  }
}
