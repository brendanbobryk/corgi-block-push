import { useState } from 'react'
import Headwear from './Headwear'
import Corgi from './Corgi'
import { corgiArt, title, crate, bone } from '../art'
import pixelCrate from '../art/retro-crate.webp'
import pixelBone from '../art/retro-bone.webp'
import { campaign } from '../game/levels.js'
import { dailyLevel } from '../game/daily.js'
import GameTool from './GameTool'
import Icon from './Icon'
import './TitleScreen.css'

function Mascot({ look, bark, emote }) {
  const [greetings, setGreetings] = useState(0)
  function greet() {
    bark()
    setGreetings(previous => previous + 1)
  }
  return (
    <button className={look.classic ? 'mascot classic' : 'mascot'}
      data-gender={look.gender} data-age={look.age} data-resting={!!emote}
      aria-label="Say hello to the corgi" onClick={greet}>
      <span className="portrait">
        <img className="welcome" src={corgiArt(look).welcome} alt="" fetchPriority="high" />
        <Headwear hat={look.hat} pixel={look.classic} portrait />
      </span>
      {emote && (
        <span className="play-break" aria-hidden="true">
          <img className="spare-crate" src={look.classic ? pixelCrate : crate} alt="" />
          <span className={'puppy down' + (look.classic ? ' classic' : '')}>
            <Corgi look={look} emote={emote === 'stand' ? null : emote} />
          </span>
          <img className="spare-bone" src={look.classic ? pixelBone : bone} alt="" />
        </span>
      )}
      {greetings > 0 && <Icon key={greetings} name="heart" />}
    </button>
  )
}

export default function TitleScreen({ state, open, select, bark, look, notice, emote }) {
  const { level, round, progress } = state
  const moves = round.board.moves
  const resume = moves > 0 || level !== campaign[0] || progress.records[level.id]
  const position = moves ? level.name + ' · ' + moves + (moves === 1 ? ' move' : ' moves') : level.name
  return (
    <section className="title-screen" aria-label="Title screen">
      <div className="title-scene">
        <h1><img src={title} alt="Corgi Block Push" /></h1>
        <Mascot emote={emote} look={look} bark={bark} />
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
