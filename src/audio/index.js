import { createSynth } from './synth.js'
import { createScore } from './score.js'
import { createEffects } from './effects.js'

let context, synth, setPlaying, playEffect
let settings = { music: true, effects: true }
let paused = false
let pendingCue = null

function update() {
  if (!context) return
  const active = !document.hidden && context.state === 'running'
  setPlaying(active && settings.music && !paused)
  synth.effects.mute(!active || !settings.effects)
  if (document.hidden || !settings.effects) pendingCue = null
  if (active && pendingCue) {
    if (performance.now() < pendingCue.expires) playEffect(pendingCue.name, settings)
    pendingCue = null
  }
}

function resume() {
  if (context.state !== 'running') context.resume().catch(() => {})
}

function visibilityChanged() {
  if (!document.hidden) resume()
  update()
}

// Only a trusted input creates the graph. On mobile, later gestures can also
// restore a context interrupted by the lock screen or an incoming call.
function unlock() {
  if (!settings.music && !settings.effects) return
  if (!context) {
    const AudioContext = window.AudioContext || window.webkitAudioContext
    if (!AudioContext) return
    try {
      context = new AudioContext({ latencyHint: 'interactive' })
      synth = createSynth(context)
      setPlaying = createScore(context, synth.music)
      playEffect = createEffects(context, synth.effects)
    } catch {
      context?.close()
      context = null
      return
    }
    context.onstatechange = update
    document.addEventListener('visibilitychange', visibilityChanged)
    update()
  }
  resume()
}

export const audio = {
  unlock,
  configure({ music, effects, gender, age }) {
    const mixerChanged = settings.music !== music || settings.effects !== effects
    settings = { music, effects, gender, age }
    if (mixerChanged) update()
  },
  pause(value) {
    paused = value
    update()
  },
  play(name) {
    if (!context || !settings.effects || document.hidden) return
    // A phone may resume just after the first tap. Keep only a fresh cue.
    if (context.state === 'running') playEffect(name, settings)
    else pendingCue = { name, expires: performance.now() + 150 }
  },
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    if (!context) return
    document.removeEventListener('visibilitychange', visibilityChanged)
    context.onstatechange = null
    setPlaying(false)
    context.close()
  })
}
