import { useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { dailyLevel, dayStamp } from '../game/daily.js'
import { campaign, practice } from '../game/levels.js'
import { minimum, nextLevel } from '../game/progress.js'
import * as art from '../art'
import Icon from './Icon'
import './Menus.css'

function Dialog({ title, close, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    dialog.focus({ preventScroll: true })
    return () => dialog.close()
  }, [])

  return (
    <dialog className="popup" aria-labelledby="menu-heading" ref={ref}
      onCancel={event => { event.preventDefault(); close?.() }}
      onClick={event => { if (event.target === event.currentTarget) close?.() }}>
      <section className="sheet">
        <h2 id="menu-heading">{title}</h2>
        {close && <button className="orb red dismiss" onClick={close} aria-label="Close"><Icon name="close" /></button>}
        <div className="contents">{children}</div>
      </section>
    </dialog>
  )
}

function Rating({ level, best }) {
  if (!best) return null
  return best === minimum(level)
    ? <img className="rating" src={art.star} alt="Perfect" />
    : <span className="rating" aria-label="Completed"><Icon name="check" /></span>
}

function LevelPicker({ open, state, start, isPractice, royal }) {
  const { level, progress } = state
  const { records, streak } = progress
  const [today, setToday] = useState(() => dailyLevel())
  useEffect(() => {
    function refresh() {
      if (!document.hidden && today.id !== 'daily:' + dayStamp()) setToday(dailyLevel())
    }
    document.addEventListener('visibilitychange', refresh)
    const interval = setInterval(refresh, 60_000)
    return () => {
      document.removeEventListener('visibilitychange', refresh)
      clearInterval(interval)
    }
  }, [today])
  const completed = campaign.filter(item => records[item.id]).length
  const perfect = campaign.filter(item => records[item.id] && records[item.id] === minimum(item)).length
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const count = streak && streak.day >= dayStamp(yesterday) ? streak.count : 0

  function choose(item) {
    if (item.id === level.id && state.round.board.status === 'playing') open(null)
    else start(item)
  }

  if (isPractice) return (
    <Dialog title="Practice" close={() => open('levels')}>
      <p>Try each move at your own pace.</p>
      {practice.map((item, i) => (
        <button key={item.id} className="action lesson" onClick={() => choose(item)}>
          <img src={[art.bone, art.poop, art.crate, art.puppy.down][i]} alt="" />
          {item.name}
          <Rating level={item} best={records[item.id]} />
        </button>
      ))}
      <button className="link" onClick={() => open('levels')}>Back to levels</button>
    </Dialog>
  )

  return (
    <Dialog title="Levels" close={() => open(state.round.board.status === 'won' ? 'result' : null)}>
      <button className="daily-card" onClick={() => choose(today.id === 'daily:' + dayStamp() ? today : dailyLevel())}>
        <img src={art.puppy.down} alt="" />
        <span>Daily challenge<small>{count ? count + '-day streak' : 'A new puzzle every day'}</small></span>
        <Rating level={today} best={records[today.id]} />
        {!records[today.id] && <Icon name="arrow" />}
      </button>
      <div className="totals">
        <span><Icon name="check" />{completed}/{campaign.length} cleared</span>
        <span><img src={art.star} alt="" />{perfect} perfect</span>
      </div>
      <div className="level-grid">
        {campaign.map((item, index) =>
          <button className={'action ' + (records[item.id] ? 'lime' : '')} key={item.id}
            aria-current={level.id === item.id ? 'step' : undefined}
            title={item.name + ' · ' + item.difficulty + (records[item.id] ? ' · Best ' + records[item.id] : '')}
            aria-label={item.name + ', ' + item.difficulty + (records[item.id] ? ', best ' + records[item.id] : '')}
            onClick={() => choose(item)}>
            {index + 1}
            <Rating level={item} best={records[item.id]} />
          </button>)}
      </div>
      <p className="royal"><Icon name="crown" />{royal ? 'Royal corgi unlocked!' : 'Earn all 15 stars to unlock a crown!'}</p>
      <button className="action secondary" onClick={() => open('practice')}>Practice puzzles</button>
      <button className="link" onClick={() => open('help')}>How to play</button>
    </Dialog>
  )
}

function Settings({ options, toggle, open, royal }) {
  const labels = { music: 'Music', effects: 'Sound effects', motion: 'Animations', classic: 'Pixel corgi' }
  if (royal) labels.crown = 'Royal crown'
  return (
    <Dialog title="Settings" close={() => open(null)}>
      <div className="switches">
        {Object.entries(labels).map(([key, label]) =>
          <button role="switch" aria-checked={options[key]} key={key} onClick={() => toggle(key)}>
            {label}
            {key === 'classic' && <img src={art.classic.down} alt="" />}
            <span aria-hidden="true">{options[key] ? 'On' : 'Off'}</span>
          </button>)}
      </div>
      <button className="action" onClick={() => open('help')}>How to play</button>
      <button className="link danger" onClick={() => open('clear')}>Reset progress</button>
      <small>Created by Brendan “Ringleader” Bobryk</small>
    </Dialog>
  )
}

function Guide({ open }) {
  return (
    <Dialog title="How to play" close={() => open(null)}>
      <div className="guide">
        <p><img src={art.puppy.down} alt="" />Swipe to take one step or tap a clear tile to walk there.</p>
        <p><img src={art.crate} alt="" />Walk into a crate to push it one tile. You can’t pull it back.</p>
        <p><img src={art.poop} alt="" />Avoid poop! If you step in it, use Undo to try again.</p>
        <p><img src={art.bone} alt="" />Pick up the treat, then get to the red doghouse.</p>
        <p><img src={art.star} alt="" />Finish in the fewest possible moves to earn a perfect star.</p>
      </div>
      <p className="keys">Arrows or WASD to move<br />Z to undo · R to restart · H for a hint</p>
      <button className="action lime" onClick={() => open(null)}>Got it!</button>
    </Dialog>
  )
}

function Celebration() {
  const canvas = useRef(null)
  useEffect(() => {
    const burst = confetti.create(canvas.current, { resize: true })
    for (const x of [.08, .92]) {
      burst({
        particleCount: 55, angle: x < .5 ? 60 : 120, spread: 58, origin: { x, y: .77 },
        colors: ['#fff074', '#fe612a', '#8de824', '#39dbff', '#fa95fc', '#ffffff'],
        scalar: .84, startVelocity: 32, ticks: 140, gravity: .83,
      })
    }
    return () => burst.reset()
  }, [])
  return <canvas className="confetti" ref={canvas} aria-hidden="true" />
}

function Result({ state, options, start, undo, open, royal }) {
  const { level, round: { board }, previousBest, progress } = state
  if (board.status === 'lost') return (
    <Dialog title="Dirty paws!" close={undo}>
      <img className="reward" src={art.poop} alt="" />
      <p>Oops, you stepped in poop!</p>
      <button className="action lime" onClick={undo}>Undo step</button>
      <button className="action secondary" onClick={() => start(level)}>Try again</button>
    </Dialog>
  )

  const next = nextLevel(level)
  const target = minimum(level)
  const perfect = board.moves === target
  const record = previousBest != null && previousBest > board.moves
  const daily = level.difficulty === 'Daily'
  const unlocked = royal && campaign.includes(level) && previousBest !== target && perfect
  const heading = unlocked ? 'Royal corgi!' : perfect ? 'Perfect!' : record ? 'New record!' : 'Home safe!'
  const label = next ? (next.difficulty === 'Practice' ? 'Next puzzle' : 'Next level') : 'Choose level'
  return (
    <Dialog title={heading}>
      {options.motion && <Celebration />}
      <div className="prize">
        <img className="reward" src={perfect ? art.star : art.house} alt="" />
        <img src={options.classic ? art.classic.down : art.puppy.down} alt="" />
        {royal && options.crown && <Icon name="crown" />}
      </div>
      <p className="outcome">{daily ? progress.streak.count + '-day streak' : level.name + ' complete!'}</p>
      <div className="summary">
        <div>Moves<strong>{board.moves}</strong></div>
        <div>Best<strong>{progress.records[level.id]}</strong></div>
        <div>Perfect<strong>{target}</strong></div>
      </div>
      <p>{unlocked ? 'All 15 stars! You unlocked the crown.' : perfect ? 'You found the shortest route!' : 'Earn a star in ' + target + ' moves.'}</p>
      <button className="action lime" onClick={() => next ? start(next) : open('levels')}>{label}</button>
      <div className="row">
        <button className="action secondary" onClick={() => start(level)}>Replay</button>
        {next && <button className="action secondary" onClick={() => open('levels')}>Levels</button>}
      </div>
    </Dialog>
  )
}

export default function Menus(props) {
  const { menu, open, clear } = props
  switch (menu) {
    case 'levels':
    case 'practice': return <LevelPicker key={menu} {...props} isPractice={menu === 'practice'} />
    case 'settings': return <Settings {...props} />
    case 'help': return <Guide open={open} />
    case 'clear': return (
      <Dialog title="Reset progress?" close={() => open('settings')}>
        <p>This clears all your records, perfect stars, daily streak and current puzzle on this device.</p>
        <p>You can’t undo this.</p>
        <button className="action lime" onClick={() => open('settings')}>Keep progress</button>
        <button className="action erase" onClick={clear}>Clear everything</button>
      </Dialog>
    )
    case 'result': return <Result {...props} />
  }
}
