import { useEffect, useState } from 'react'
import Icon from './Icon'
import { bone, house } from '../art'

export function Header({ open }) {
  return (
    <header>
      <button className="orb" aria-label="Levels" title="Levels and daily challenge" onClick={() => open('levels')}>
        <Icon name="levels" />
      </button>
      <h1 aria-label="Corgi Block Push">
        <span className="wordmark">Corgi</span>
        <span className="subtitle">Block Push</span>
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
        {level.difficulty === 'Practice' ? (level.id === '13' ? 'Free play' : 'Lesson ' + (Number(level.id) + 1)) : level.name}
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

export function Controls({ undo, reset, hint, canUndo }) {
  return (
    <nav aria-label="Game controls">
      <button className="tool" onClick={undo} disabled={!canUndo} title="Undo (Z)">
        <span className="orb"><Icon name="undo" /></span>Undo
      </button>
      <button className="tool" onClick={reset} title="Restart (R)">
        <span className="orb"><Icon name="restart" /></span>Restart
      </button>
      <button className="tool" onClick={hint} title="Hint (H)">
        <span className="orb"><Icon name="hint" /></span>Hint
      </button>
    </nav>
  )
}
