import { useEffect, useState } from 'react'
import Icon from './Icon'
import { bone, house, title } from '../art'

export function Header({ open, home }) {
  return (
    <header>
      <button className="orb" aria-label="Title screen" title="Title screen" onClick={home}>
        <Icon name="home" />
      </button>
      <h1 aria-label="Corgi Block Push">
        <img src={title} alt="Corgi Block Push" />
      </h1>
      <button className="orb" aria-label="Settings" title="Settings and help" onClick={() => open('settings')}>
        <Icon name="settings" />
      </button>
    </header>
  )
}

export function Score({ level, best, moves, open }) {
  return (
    <div className="scorebar">
      <div className="stat"><Icon name="paw" /><div>Moves<strong key={moves}>{moves}</strong></div></div>
      <button className="level-name" onClick={() => open('levels')} aria-label={level.name + ', select level'}>
        <Icon name="levels" />
        {level.label ?? level.name}
      </button>
      <div className="stat"><Icon name="trophy" /><div>Best<strong>{best ?? '–'}</strong></div></div>
    </div>
  )
}

export function Mission({ round, open, beginner }) {
  const { board, message } = round
  const [showControls, setShowControls] = useState(false)
  useEffect(() => {
    if (!beginner || board.moves) return
    const timer = setTimeout(() => setShowControls(true), 5500)
    return () => clearTimeout(timer)
  }, [beginner, board.moves])
  const guidance = beginner && !board.moves && showControls
  const text = message || (guidance ? 'Swipe or tap a tile to move' : board.collected ? 'Return to the doghouse' : 'Collect the treat')
  return (
    <button className="mission" onClick={() => open('help')} aria-label={text + ' How to play'}>
      <span key={text} role="status">
        {!message && !guidance && <img src={board.collected ? house : bone} alt="" />}
        {text}
      </span>
    </button>
  )
}

export function Controls({ reset, hint }) {
  return (
    <nav aria-label="Game controls">
      <button className="tool" onClick={reset} title="Restart (R)">
        <span className="orb"><Icon name="restart" /></span>Restart
      </button>
      <button className="tool" onClick={hint} title="Hint (H)">
        <span className="orb"><Icon name="hint" /></span>Hint
      </button>
    </nav>
  )
}

export function Status({ round }) {
  const { board, cue, message } = round
  const { moves, dog, size } = board
  return (
    <div className="sr-only" role="status">
      {moves} {moves === 1 ? 'move' : 'moves'}. Row {Math.floor(dog / size) + 1}, column {dog % size + 1}.
      {cue === 'blocked' ? 'Blocked.' : cue === 'push' ? 'Crate pushed.' : ''}
      {board.collected ? 'Treat collected. Head home!' : 'Collect the treat!'} {message}
    </div>
  )
}
