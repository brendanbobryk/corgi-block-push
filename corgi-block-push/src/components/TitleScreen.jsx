import { useState } from 'react'
import { audio } from '../audio'
import { title } from '../art'
import welcome from '../art/welcome.webp'
import { campaign } from '../game/levels.js'
import { dailyLevel } from '../game/daily.js'
import Icon from './Icon'
import './TitleScreen.css'

function Mascot() {
  const [greetings, setGreetings] = useState(0)
  function greet() {
    audio.play('bark')
    setGreetings(previous => previous + 1)
  }
  return (
    <button className="mascot" aria-label="Say hello to the corgi" onClick={greet}>
      <img src={welcome} alt="" fetchPriority="high" />
      {greetings > 0 && <Icon key={greetings} name="heart" />}
    </button>
  )
}

export default function TitleScreen({ state, open, select }) {
  const { level, round, progress } = state
  const moves = round.board.moves
  const resume = moves > 0 || level !== campaign[0] || progress.records[level.id]
  const position = moves ? level.name + ' · ' + moves + (moves === 1 ? ' move' : ' moves') : level.name
  return (
    <section className="title-screen" aria-label="Title screen">
      <div className="title-scene">
        <h1><img src={title} alt="Corgi Block Push" /></h1>
        <Mascot />
      </div>
      <nav className="title-actions" aria-label="Main menu">
        <button className="launch" onClick={() => select(level)}>
          <Icon name="play" />
          {resume ? <span>Continue<small>{position}</small></span> : 'Play'}
        </button>
        <button onClick={() => open('levels')}><Icon name="levels" />Choose level</button>
        <button onClick={() => open('practice')}><Icon name="book" />Tutorials</button>
        <button onClick={() => select(dailyLevel())}><Icon name="calendar" />Daily challenge</button>
      </nav>
      <button className="orb title-settings" aria-label="Settings" onClick={() => open('settings')}>
        <Icon name="settings" />
      </button>
    </section>
  )
}
