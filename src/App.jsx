import { preload } from 'react-dom'
import houseScene from './art/homecoming.webp'
import { corgiArt } from './art'
import { useCorgiIdle } from './useCorgiIdle'
import { audio } from './audio'
import Board from './components/Board'
import { Controls, Header, Mission, Score, Status } from './components/Hud'
import Menus from './components/Menus'
import TitleScreen from './components/TitleScreen'
import Bandana from './components/Bandana'
import { BadgeNotice } from './components/Badges'
import { outfit } from './game/wardrobe.js'
import { useBadges } from './useBadges'
import { campaign } from './game/levels.js'
import { useGame } from './useGame'
import './App.css'

export default function App() {
  const { state, dispatch, menu, actions, options, paused } = useGame()
  const { atTitle, level, round, progress: { records }, revision } = state
  const { open, home, select, start, bark } = actions
  const { badges, current } = useBadges(state.progress)
  const look = { ...options, ...outfit(options, badges) }
  const emote = useCorgiIdle({ state, menu, dispatch, motion: options.motion })
  const royal = badges.some(badge => badge.id === 'royal' && badge.earned)
  const notice = current && <BadgeNotice badge={current} />
  const banner = !menu && round.board.status === 'playing' && notice

  // Fetch the selected layers before the first idle pose, even on a cold start.
  const art = corgiArt(look)
  const face = corgiArt({ ...look, bandana: 'none' }).down
  for (const layer of [art.down, art.right, art.up, face, art.emotes, art.scarves]) {
    if (layer) preload(layer, { as: 'image', fetchPriority: 'low' })
  }

  // Let the illustration and walk cycle load during play, before the first win.
  if (!atTitle) {
    preload(houseScene, { as: 'image', fetchPriority: 'low' })
    preload(art.waddle, { as: 'image', fetchPriority: 'low' })
  }

  return (
    <main className={options.motion ? '' : 'still'} onPointerDownCapture={audio.unlock}
      onPointerUpCapture={audio.unlock} onClickCapture={audio.unlock}>
      <Bandana color={look.bandana} pixel={look.classic} age={look.age} />
      <div className="backyard" aria-hidden="true"><i /><i /><i /><i /></div>
      {atTitle ? (
        <TitleScreen emote={emote} state={state} open={open} select={select} look={look} bark={bark} notice={banner} />
      ) : (
        <div className="play-area" inert={paused}>
          <Header open={open} home={home} notice={banner} />
          <Score level={level} best={records[level.id]} moves={round.board.moves} open={open} />
          <Board emote={emote} key={revision} round={round} dispatch={dispatch} paused={paused}
            motion={options.motion && !menu} look={look} />
          <Mission round={round} open={open} beginner={level === campaign[0] && !records[level.id]} />
          <Controls reset={() => start(level)} hint={() => dispatch({ type: 'hint' })} />
          <Status round={round} />
        </div>
      )}
      {menu && (
        <Menus menu={menu} state={state} options={look}
          badges={badges} royal={royal} notice={notice} {...actions} />
      )}
    </main>
  )
}
