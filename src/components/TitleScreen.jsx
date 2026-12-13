import { useState } from 'react'
import Corgi from './Corgi'
import Headwear from './Headwear'
import { title, crate, bone } from '../art'
import welcome from '../art/welcome.webp'
import { campaign } from '../game/levels.js'
import { dailyLevel } from '../game/daily.js'
import GameTool from './GameTool'
import Icon from './Icon'
import './TitleScreen.css'

function Mascot({ look, bark }) {
  const [greetings, setGreetings] = useState(0)
  function greet() {
    bark()
    setGreetings(previous => previous + 1)
  }
  return (
    <button className="mascot" aria-label="Say hello to the corgi" onClick={greet}>
      {look.classic ? (
        <>
          <img className="mascot-crate" src={crate} alt="" />
          <span className="puppy classic down"><Corgi look={look} /></span>
          <img className="mascot-treat" src={bone} alt="" />
        </>
      ) : (
        <>
          <img className="welcome" src={welcome} alt="" fetchPriority="high" />
          <Headwear hat={look.hat} />
        </>
      )}
      {greetings > 0 && <Icon key={greetings} name="heart" />}
    </button>
  )
}

export default function TitleScreen({ state, open, select, bark, look, notice }) {
  const { level, round, progress } = state
  const moves = round.board.moves
  const resume = moves > 0 || level !== campaign[0] || progress.records[level.id]
  const position = moves ? level.name + ' · ' + moves + (moves === 1 ? ' move' : ' moves') : level.name
  return (
    <section className="title-screen" aria-label="Title screen">
      <div className="title-scene">
        <h1><img src={title} alt="Corgi Block Push" /></h1>
        <Mascot look={look} bark={bark} />
        {notice}
      </div>
      <nav className="title-actions" aria-label="Main menu">
        <button className="launch" onClick={() => select(level)}>
          <Icon name="play" />
          {resume ? <span>Continue<small>{position}</small></span> : 'Play'}
        </button>
        <button onClick={() => open('levels')}><Icon name="levels" />Choose level</button>
        <button onClick={() => select(dailyLevel())}><Icon name="calendar" />Daily challenge</button>
        <button onClick={() => open('practice')}><Icon name="book" />Tutorials</button>
      </nav>
      <nav className="title-tools" aria-label="Player menu">
        <GameTool icon="wardrobe" onClick={() => open('wardrobe')}>Wardrobe</GameTool>
        <GameTool icon="trophy" onClick={() => open('badges')}>Achievements</GameTool>
        <GameTool icon="settings" onClick={() => open('settings')}>Settings</GameTool>
      </nav>
    </section>
  )
}
