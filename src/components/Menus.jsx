import { useEffect, useState } from 'react'
import Dialog from './Dialog'
import Homecoming from './Homecoming'
import { dailyLevel, dayStamp } from '../game/daily.js'
import { campaign, practice } from '../game/levels.js'
import { minimum } from '../game/progress.js'
import * as art from '../art'
import Icon from './Icon'
import './Menus.css'

function Rating({ level, best }) {
  if (!best) return null
  return best === minimum(level)
    ? <img className="rating" src={art.star} alt="Perfect" />
    : <span className="rating" aria-label="Completed"><Icon name="check" /></span>
}

function LevelPicker({ open, close, state, select, royal }) {
  const { level, progress } = state
  const { records, streak } = progress
  const [today, setToday] = useState(dailyLevel)
  useEffect(() => {
    function refresh() {
      if (!document.hidden) setToday(dailyLevel())
    }
    document.addEventListener('visibilitychange', refresh)
    const interval = setInterval(refresh, 60_000)
    return () => {
      document.removeEventListener('visibilitychange', refresh)
      clearInterval(interval)
    }
  }, [])
  const completed = campaign.filter(item => records[item.id])
  const perfect = completed.filter(item => records[item.id] === minimum(item)).length
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const count = streak && streak.day >= dayStamp(yesterday) ? streak.count : 0

  return (
    <Dialog title="Levels" close={close}>
      <button className="daily-card" onClick={() => select(dailyLevel())}>
        <Icon name="sun" />
        <span>Daily challenge<small>{count ? count + '-day streak' : 'Fresh puzzle every day'}</small></span>
        <Rating level={today} best={records[today.id]} />
      </button>
      <div className="totals">
        <span><Icon name="check" />{completed.length}/{campaign.length} cleared</span>
        <span><img src={art.star} alt="" />{perfect} perfect</span>
      </div>
      <div className="level-grid">
        {campaign.map((item, index) =>
          <button className={records[item.id] ? 'cleared' : undefined} key={item.id}
            aria-current={level.id === item.id ? 'step' : undefined}
            title={item.name + ' · ' + item.difficulty + (records[item.id] ? ' · Best ' + records[item.id] : '')}
            aria-label={item.name + ', ' + item.difficulty + (records[item.id] ? ', best ' + records[item.id] : '')}
            onClick={() => select(item)}>
            {index + 1}
            <Rating level={item} best={records[item.id]} />
          </button>)}
      </div>
      <p className="royal"><Icon name="crown" />{royal ? 'Royal corgi unlocked!' : campaign.length + ' stars unlock the crown'}</p>
      <div className="choices">
        <button className="action" onClick={() => open('practice')}><Icon name="book" />Tutorials</button>
        <button className="orb" onClick={() => open('help')} aria-label="How to play" title="How to play">?</button>
      </div>
    </Dialog>
  )
}

const lessonIcons = { bone: art.bone, poop: art.poop, crate: art.crate, corgi: art.puppy.down }

function Tutorials({ state, select, open, close }) {
  return (
    <Dialog title="Tutorials" close={close}>
      {practice.map(item => (
        <button key={item.id} title={item.tip} className="action lesson" onClick={() => select(item)}>
          <img src={lessonIcons[item.icon]} alt="" />
          <span>{item.name}</span>
          <Rating level={item} best={state.progress.records[item.id]} />
        </button>
      ))}
      <button className="action primary" onClick={() => open('help')}>How to play</button>
    </Dialog>
  )
}

function Settings({ options, toggle, open, close, royal }) {
  const labels = { music: 'Music', effects: 'Sound effects', motion: 'Animations', classic: 'Pixel corgi' }
  if (royal) labels.crown = 'Royal crown'
  return (
    <Dialog title="Settings" close={close}>
      <div className="switches">
        {Object.entries(labels).map(([key, label]) =>
          <button role="switch" aria-checked={options[key]} key={key} onClick={() => toggle(key)}>
            {key === 'classic' ? <img src={art.classic.down} alt="" /> : <Icon name={key} />}
            {label}
            <span aria-hidden="true">{options[key] ? 'On' : 'Off'}</span>
          </button>)}
      </div>
      <div className="choices">
        <button className="action" onClick={() => open('help')}>How to play</button>
        <button className="orb danger" title="Reset progress" aria-label="Reset progress" onClick={() => open('clear')}><Icon name="trash" /></button>
      </div>
      <small>Brendan “Ringleader” Bobryk</small>
    </Dialog>
  )
}

function Guide({ close }) {
  return (
    <Dialog title="How to play" close={close}>
      <div className="guide">
        <p><img src={art.puppy.down} alt="" />Swipe one step or tap a clear tile to walk there.</p>
        <p><img src={art.crate} alt="" />Push crates one tile at a time. You can’t pull them back.</p>
        <p><img src={art.poop} alt="" />Stepped in poop? Restart the level.</p>
        <p><img src={art.bone} alt="" />Grab the treat, then head home.</p>
        <p><img src={art.star} alt="" />Use the fewest moves to earn a star.</p>
      </div>
      <p className="keys">Arrows or WASD to move<br />R to restart · H for a hint</p>
      <button className="action primary" onClick={close}>Got it!</button>
    </Dialog>
  )
}

function Result(props) {
  const { state: { level, round: { board } }, start, home } = props
  if (board.status === 'won') return <Homecoming {...props} />
  const hitHazard = board.hazards.includes(board.dog)
  return (
    <Dialog title="Attempt over">
      <img className="reward" src={hitHazard ? art.poop : art.puppy.down} alt="" />
      <p className="loss">{hitHazard ? 'Stepped in poop!' : 'Try a different path.'}</p>
      <div className="choices">
        <button className="action primary" onClick={() => start(level)}>Restart level</button>
        <button className="orb" aria-label="Title screen" title="Title screen" onClick={home}><Icon name="home" /></button>
      </div>
    </Dialog>
  )
}

export default function Menus(props) {
  const { menu, close, clear } = props
  switch (menu) {
    case 'levels': return <LevelPicker {...props} />
    case 'practice': return <Tutorials {...props} />
    case 'settings': return <Settings {...props} />
    case 'help': return <Guide close={close} />
    case 'clear': return (
      <Dialog title="Reset progress?" close={close}>
        <p>This permanently clears your records, stars, daily streak and current puzzle on this device.</p>
        <button className="action primary" onClick={close}>Keep progress</button>
        <button className="action erase" onClick={clear}>Clear everything</button>
      </Dialog>
    )
    case 'result': return <Result {...props} />
  }
}
