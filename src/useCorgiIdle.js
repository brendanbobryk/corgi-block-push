import { useEffect, useState } from 'react'
import { watchIdle } from './game/emotes.js'

export function useCorgiIdle({ state, menu, dispatch, motion }) {
  const [emote, show] = useState(null)
  const { atTitle, round, revision } = state
  const active = !menu && (atTitle || (round.board.status === 'playing' && !round.path.length))

  // A progress update at nap time must leave the five-minute timer running.
  useEffect(() => {
    if (active) return watchIdle(window, { motion, show, dispatch, between: atTitle ? 'stand' : null })
  }, [active, atTitle, revision, round.tick, motion, dispatch])

  return active ? emote : null
}
