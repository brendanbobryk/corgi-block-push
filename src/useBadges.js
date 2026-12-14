import { useEffect, useMemo, useRef, useState } from 'react'
import { achievements } from './game/achievements.js'
import { audio } from './audio'

// Existing records populate the case silently. Only new achievements get a fanfare.
export function useBadges(progress) {
  const badges = useMemo(() => achievements(progress), [progress])
  const previous = useRef(badges)
  const [queue, setQueue] = useState([])
  const current = queue[0]

  useEffect(() => {
    const before = new Set(previous.current.filter(b => b.earned).map(b => b.id))
    previous.current = badges
    const unlocked = badges.filter(b => b.earned && !before.has(b.id))
    if (unlocked.length) setQueue(items => [...items, ...unlocked])
    else if (before.size && !badges.some(b => b.earned)) setQueue([])
  }, [badges])

  useEffect(() => {
    if (!current) return
    // Allow the puzzle fanfare and bark to finish first.
    const chime = setTimeout(() => audio.play('badge'), 1340)
    const dismiss = setTimeout(() => setQueue(items => items.slice(1)), 3200)
    return () => {
      clearTimeout(chime)
      clearTimeout(dismiss)
    }
  }, [current])

  return { badges, current }
}
