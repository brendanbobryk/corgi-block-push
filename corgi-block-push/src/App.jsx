import { useEffect, useLayoutEffect, useReducer, useState } from 'react'
import { audio } from './audio'
import { puppy, classic } from './art'
import Board from './components/Board'
import { STEP_MS } from './components/useBoardMotion'
import { Controls, Header, Mission, Score } from './components/Hud'
import Menus from './components/Menus'
import TitleScreen from './components/TitleScreen'
import { initSession, savedRun, sessionReducer } from './game/session.js'
import { hasCrown } from './game/progress.js'
import { campaign } from './game/levels.js'
import { loadOptions, store } from './game/storage.js'
import './App.css'

const directions = {
  arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right',
  arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down',
}

export default function App() {
  const [state, dispatch] = useReducer(sessionReducer, null, initSession)
  const [options, setOptions] = useState(loadOptions)
  const [dialogs, setDialogs] = useState([])
  const menu = dialogs.at(-1)
  const { atTitle, level, round, progress, revision } = state
  const { board, cue, tick, path } = round
  const finished = board.status !== 'playing'
  const paused = atTitle || finished || Boolean(menu)
  const royal = hasCrown(progress.records)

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
    audio.play(type === 'start' ? 'reset' : 'tap')
    dispatch({ type, level: selected })
    setDialogs([])
  }

  const start = selected => navigate('start', selected)
  const select = selected => navigate('select', selected)
  const home = () => navigate('title')

  function toggle(key) {
    const value = { ...options, [key]: !options[key] }
    audio.configure(value)
    audio.unlock()
    audio.play('tap')
    setOptions(value)
  }

  useEffect(() => {
    audio.configure(options)
    store('options', options)
    for (const src of Object.values(options.classic ? classic : puppy)) new Image().src = src
  }, [options])

  useEffect(() => {
    if (cue) audio.play(cue)
  }, [cue, tick])

  useEffect(() => {
    audio.pause(paused)
  }, [paused])

  useEffect(() => {
    store('records', progress.records)
    store('streak', progress.streak)
  }, [progress])

  // Commit the fresh attempt before a loss is painted, including on an immediate reload.
  useLayoutEffect(() => {
    store('session', savedRun(state))
  }, [state])

  // A restored browser page can skip mount. A simple tab switch should stay in play.
  useEffect(() => {
    function restore(event) {
      if (!event.persisted) return
      dispatch({ type: 'title' })
      setDialogs([])
    }
    window.addEventListener('pageshow', restore)
    return () => window.removeEventListener('pageshow', restore)
  }, [])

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
    function onHide() {
      if (document.hidden) dispatch({ type: 'stop' })
    }
    window.addEventListener('keydown', keyboard)
    document.addEventListener('visibilitychange', onHide)
    return () => {
      window.removeEventListener('keydown', keyboard)
      document.removeEventListener('visibilitychange', onHide)
    }
  }, [atTitle, menu, level, finished, board.status])

  return (
    <main className={options.motion ? '' : 'still'} onPointerDownCapture={audio.unlock}
      onPointerUpCapture={audio.unlock} onClickCapture={audio.unlock}>
      <div className="backyard" aria-hidden="true"><i /><i /><i /><i /></div>
      {atTitle ? (
        <TitleScreen {...{ state, open, select }} />
      ) : (
        <div className="play-area" inert={paused}>
          <Header open={open} home={home} />
          <Score level={level} best={progress.records[level.id]} moves={board.moves} open={open} />
          <Board key={revision} round={round} dispatch={dispatch} paused={paused}
            motion={options.motion && !menu} classic={options.classic} crowned={royal && options.crown} />
          <Mission round={round} open={open} beginner={level === campaign[0] && !progress.records[level.id]} />
          <Controls reset={() => start(level)} hint={() => dispatch({ type: 'hint' })} />
          <div className="sr-only" role="status">
            {board.moves} {board.moves === 1 ? 'move' : 'moves'}. Row {Math.floor(board.dog / board.size) + 1}, column {board.dog % board.size + 1}.
            {cue === 'blocked' ? 'Blocked.' : cue === 'push' ? 'Crate pushed.' : ''}
            {board.collected ? 'Treat collected. Head home!' : 'Collect the treat!'} {round.message}
          </div>
        </div>
      )}
      {menu && <Menus {...{ menu, state, options, toggle, open, close, start, select, home, royal }}
        clear={() => navigate('clear')} />}
    </main>
  )
}
