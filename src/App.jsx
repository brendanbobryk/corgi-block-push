import { preload } from 'react-dom'
import houseScene from './art/homecoming.webp'
import gait from './art/waddle.webp'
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
  const look = { ...outfit(options, badges), classic: options.classic }
  const royal = badges.some(badge => badge.id === 'royal' && badge.earned)
  const notice = current && <BadgeNotice badge={current} />
  const banner = !menu && round.board.status === 'playing' && notice

  // Let the illustration and walk cycle load during play, before the first win.
  if (!atTitle) {
    preload(houseScene, { as: 'image', fetchPriority: 'low' })
    preload(gait, { as: 'image', fetchPriority: 'low' })
  }

  return (
    <main className={options.motion ? '' : 'still'} onPointerDownCapture={audio.unlock}
      onPointerUpCapture={audio.unlock} onClickCapture={audio.unlock}>
      <Bandana color={look.bandana} pixel={look.classic} />
      <div className="backyard" aria-hidden="true"><i /><i /><i /><i /></div>
      {atTitle ? (
        <TitleScreen state={state} open={open} select={select} look={look} bark={bark} notice={banner} />
      ) : (
        <div className="play-area" inert={paused}>
          <Header open={open} home={home} notice={banner} />
          <Score level={level} best={records[level.id]} moves={round.board.moves} open={open} />
          <Board key={revision} round={round} dispatch={dispatch} paused={paused}
            motion={options.motion && !menu} look={look} />
          <Mission round={round} open={open} beginner={level === campaign[0] && !records[level.id]} />
          <Controls reset={() => start(level)} hint={() => dispatch({ type: 'hint' })} />
          <Status round={round} />
        </div>
      )}
      {menu && (
        <Menus menu={menu} state={state} options={{ ...options, ...look }}
          badges={badges} royal={royal} notice={notice} {...actions} />
      )}
    </main>
  )
}
