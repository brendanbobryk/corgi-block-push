import { useEffect, useLayoutEffect, useReducer, useState } from 'react'
import { audio } from './audio'
import { corgiArt } from './art'
import { STEP_MS } from './components/useBoardMotion'
import { initSession, savedRun, sessionReducer } from './game/session.js'
import { defaults, loadOptions, store } from './game/storage.js'

const directions = {
  arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right',
  arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down',
}

function useOptions() {
  const [options, setOptions] = useState(loadOptions)

  useEffect(() => {
    audio.configure(options)
    store('options', options)
  }, [options])

  // Warm just this look’s three directions and idle sheet before the first step.
  const art = corgiArt(options)
  useEffect(() => {
    for (const src of [art.down, art.right, art.up, art.emotes]) new Image().src = src
  }, [art])

  function change(changes) {
    const value = { ...options, ...changes }
    // Enabling audio must take effect during the trusted tap on mobile.
    audio.configure(value)
    audio.unlock()
    audio.play('tap')
    setOptions(value)
  }

  return [options, change]
}

function useSave(state) {
  const { id, steps } = savedRun(state)
  const { records, streak, milestones } = state.progress

  // Save before paint on a loss. Hints, blocked moves and menus keep the same route.
  useLayoutEffect(() => { store('session', { id, steps }) }, [id, steps])
  useEffect(() => { store('records', records) }, [records])
  useEffect(() => { store('streak', streak) }, [streak])
  useEffect(() => { store('milestones', milestones) }, [milestones])
}

export function useGame() {
  const [state, dispatch] = useReducer(sessionReducer, null, initSession)
  const [options, change] = useOptions()
  const [dialogs, setDialogs] = useState([])
  const menu = dialogs.at(-1)
  const { atTitle, level, round } = state
  const { board, cue, tick, path } = round
  const finished = board.status !== 'playing'
  const paused = atTitle || finished || Boolean(menu)
  useSave(state)

  function open(name) {
    audio.play('tap')
    dispatch({ type: 'stop' })
    setDialogs(stack => [...stack, name])
  }

  function close() {
    audio.play('tap')
    setDialogs(stack => stack.slice(0, -1))
  }

  function navigate(type, selected) {
    if (type !== 'clear') audio.play(type === 'start' ? 'reset' : 'tap')
    dispatch({ type, level: selected })
    setDialogs([])
  }

  useEffect(() => { if (cue) audio.play(cue) }, [cue, tick])
  useEffect(() => { audio.pause(paused) }, [paused])

  useEffect(() => {
    if (paused || !path.length) return
    const timer = setTimeout(() => dispatch({ type: 'walk', tick }), STEP_MS + 4)
    return () => clearTimeout(timer)
  }, [paused, path, tick])

  useEffect(() => {
    if (!finished || menu) return
    const timer = setTimeout(() => setDialogs(['result']), options.motion ? 510 : 50)
    return () => clearTimeout(timer)
  }, [finished, menu, options.motion])

  // A restored page can skip mount. A tab switch only stops queued walking.
  useEffect(() => {
    function restore(event) {
      if (!event.persisted) return
      dispatch({ type: 'title' })
      setDialogs([])
    }
    function onHide() {
      if (document.hidden) dispatch({ type: 'stop' })
    }
    window.addEventListener('pageshow', restore)
    document.addEventListener('visibilitychange', onHide)
    return () => {
      window.removeEventListener('pageshow', restore)
      document.removeEventListener('visibilitychange', onHide)
    }
  }, [])

  useLayoutEffect(() => {
    let last = 0
    function keyboard(event) {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      const key = event.key.toLowerCase()
      if (atTitle) {
        if (!menu && !event.repeat && event.target === document.body && key === 'enter') {
          audio.unlock()
          navigate('select', level)
        }
        return
      }
      const retry = board.status === 'lost' && key === 'r'
      if ((menu || finished) && !retry) return
      const direction = directions[key]
      if (!direction && !['r', 'h', 'escape'].includes(key)) return
      event.preventDefault()
      if (event.repeat && (!direction || event.timeStamp - last < STEP_MS - 16)) return
      last = event.timeStamp
      audio.unlock()
      if (key === 'r') navigate('start', level)
      else if (key === 'escape') open('settings')
      else if (key === 'h') dispatch({ type: 'hint' })
      else dispatch({ type: 'move', direction })
    }
    window.addEventListener('keydown', keyboard)
    return () => window.removeEventListener('keydown', keyboard)
  }, [atTitle, menu, level, finished, board.status])

  const actions = {
    open, close, change,
    bark: () => {
      audio.play('bark')
      if (menu !== 'wardrobe') dispatch({ type: 'bark' })
    },
    start: selected => navigate('start', selected),
    select: selected => navigate('select', selected),
    home: () => navigate('title'),
    clear: () => {
      change({ hat: defaults.hat, bandana: defaults.bandana })
      navigate('clear')
    },
  }
  return { state, dispatch, menu, actions, options, paused }
}
