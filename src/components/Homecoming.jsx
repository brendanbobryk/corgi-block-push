import { useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { audio } from '../audio'
import { campaign } from '../game/levels.js'
import { minimum, nextLevel } from '../game/progress.js'
import { star } from '../art'
import Dialog from './Dialog'
import Icon from './Icon'
import './Homecoming.css'

function Celebration() {
  const canvas = useRef(null)
  useEffect(() => {
    const burst = confetti.create(canvas.current, { resize: true })
    const speed = Math.min(30, canvas.current.clientHeight * .05)
    for (const x of [.08, .92]) {
      burst({
        particleCount: 25, angle: x < .5 ? 68 : 112, spread: 45, origin: { x, y: .81 },
        colors: ['#ffcf38', '#ffa636', '#a5cc46', '#ffd9b2', '#fff6e2'],
        scalar: .82, startVelocity: speed, ticks: 100, gravity: .86,
      })
    }
    return () => burst.reset()
  }, [])
  return <canvas className="confetti" ref={canvas} aria-hidden="true" />
}

function Waddle({ motion }) {
  const [take, setTake] = useState(0)
  function again() {
    audio.play('bark')
    setTake(value => value + 1)
  }

  return (
    <button className="doorway" onClick={again} disabled={!motion} aria-label="Wiggle again">
      <span key={take} className="waddle"><span className="stride" /></span>
    </button>
  )
}

export default function Homecoming({ state, options, start, open, home, royal }) {
  const { level, round: { board }, previousBest, progress } = state
  const next = nextLevel(level)
  const target = minimum(level)
  const perfect = board.moves === target
  const record = previousBest != null && previousBest > board.moves
  const daily = level.difficulty === 'Daily'
  const unlocked = royal && campaign.includes(level) && previousBest !== target && perfect
  const heading = unlocked ? 'Royal corgi!' : perfect ? 'Perfect!' : record ? 'New record!' : 'Home safe!'
  const label = next ? (next.difficulty === 'Practice' ? 'Next puzzle' : 'Next level') : 'Choose level'
  const choose = () => open('levels')

  return (
    <Dialog title={heading} victory>
      {options.motion && perfect && <Celebration />}
      <div className="crest" aria-hidden="true">
        {unlocked || (royal && options.crown) ? <Icon name="crown" /> : perfect && <img src={star} alt="" />}
      </div>
      <p className="outcome">
        {daily && <Icon name="sun" />}
        {unlocked ? 'Crown unlocked!' : daily ? progress.streak.count + '-day streak' : level.label ?? level.name}
      </p>
      <div className="summary">
        <div>Moves<strong>{board.moves}</strong></div>
        <div>Best<strong>{progress.records[level.id]}</strong></div>
        <div>Perfect<strong>{target}</strong></div>
      </div>
      <nav className="result-actions" aria-label="Puzzle actions">
        <button className="action primary" onClick={next ? () => start(next) : choose}>{label}</button>
        <button className="orb replay" aria-label="Replay" title="Replay" onClick={() => start(level)}><Icon name="restart" /></button>
        {next && <button className="orb" aria-label="Levels" title="Levels" onClick={choose}><Icon name="levels" /></button>}
        <button className="orb" aria-label="Title screen" title="Title screen" onClick={home}><Icon name="home" /></button>
      </nav>
      <Waddle motion={options.motion} />
      <div className="sunlight" aria-hidden="true"><i /><i /><i /></div>
    </Dialog>
  )
}
