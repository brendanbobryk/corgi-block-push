import { idleSeconds } from './progress.js'

// Only a Wardrobe preview wakes up automatically after the sleep duration.
export const emoteDurations = {
  tilt: 1900, twitch: 1700, scratch: 2200, yawn: 2400, stretch: 2300, sleep: 4500,
}

const awake = ['tilt', 'twitch', 'scratch', 'stretch']

function idleSequence(motion, between) {
  const nap = idleSeconds.nap * 1000
  const cues = []
  if (motion) {
    // On the title screen, step off the crate before tilting a planted head.
    const start = between === 'stand' ? 1 : 0
    const first = start + Math.floor(Math.random() * (awake.length - start))
    for (let i = 0; i < awake.length; i++) {
      const pose = awake[(first + i) % awake.length]
      const at = 5000 + i * 6000
      cues.push([at, pose], [at + emoteDurations[pose], null])
    }
    cues.push([nap - emoteDurations.yawn, 'yawn'])
  }
  cues.push([nap, 'sleep', idleSeconds.nap], [idleSeconds.loaf * 1000, 'sleep', idleSeconds.loaf])
  return cues
}

// Keep one timer. Each cue is relative to the last interaction so a late
// animation frame cannot delay either achievement or extend the next pose.
export function watchIdle(view, { motion, show, dispatch, between = null }) {
  const listeners = new AbortController()
  const capture = { capture: true, signal: listeners.signal }
  let timer

  function wake() {
    view.clearTimeout(timer)
    show(null)
  }

  function restart() {
    wake()
    if (view.document.hidden) return
    const since = view.performance.now()
    const cues = idleSequence(motion, between)
    function next() {
      if (!cues.length) return
      const [at, pose, seconds] = cues.shift()
      timer = view.setTimeout(() => {
        if (view.document.hidden) return
        show(pose ?? between)
        if (seconds) dispatch({ type: 'idle', seconds })
        next()
      }, since + at - view.performance.now())
    }
    next()
  }

  view.addEventListener('pointerdown', wake, capture)
  view.addEventListener('pagehide', wake, capture)
  view.document.addEventListener('visibilitychange', restart, capture)
  for (const event of ['pointerup', 'pointercancel', 'keydown', 'click', 'pageshow']) {
    view.addEventListener(event, restart, capture)
  }
  restart()
  return () => {
    listeners.abort()
    wake()
  }
}
