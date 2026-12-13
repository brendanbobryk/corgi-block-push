import { useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { campaign } from '../game/levels.js'
import { minimum, nextLevel } from '../game/progress.js'
import { star, corgiArt } from '../art'
import Dialog from './Dialog'
import GameTool from './GameTool'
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

function Waddle({ options, bark }) {
  const [take, setTake] = useState(0)
  function again() {
    bark()
    setTake(value => value + 1)
  }

  return (
    <button className="doorway" onClick={again} disabled={!options.motion} aria-label="Wiggle again"
      data-age={options.age} data-gender={options.gender} data-pixel={options.classic}
      style={{ '--walk': 'url(' + corgiArt(options).waddle + ')' }}>
      <span key={take} className="waddle"><span className="stride" /></span>
    </button>
  )
}

export default function Homecoming({ state, options, start, open, home, royal, bark, notice }) {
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
    <Dialog title={heading} victory notice={notice}>
      {options.motion && perfect && <Celebration />}
      <div className="crest" aria-hidden="true">
        {unlocked || options.hat === 'crown' ? <Icon name="crown" /> : perfect && <img src={star} alt="" />}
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
        <GameTool icon="restart" onClick={() => start(level)}>Replay</GameTool>
        {next && <GameTool icon="levels" onClick={choose}>Levels</GameTool>}
        <GameTool icon="home" onClick={home} title="Title screen">Home</GameTool>
      </nav>
      <Waddle options={options} bark={bark} />
      <div className="sunlight" aria-hidden="true"><i /><i /><i /></div>
    </Dialog>
  )
}
