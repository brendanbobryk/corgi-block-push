import { recordWin } from './progress.js'
import { roundReducer, startRound } from './round.js'
import { loadProgress, loadRun } from './storage.js'
import { campaign } from './levels.js'

export function initSession() {
  const { level, steps } = loadRun()
  return { level, round: startRound(level, steps), progress: loadProgress(), revision: 0 }
}

export function sessionReducer(state, action) {
  const { level, round, progress } = state
  if (action.type === 'start' || action.type === 'clear') {
    const clear = action.type === 'clear'
    const next = clear ? campaign[0] : action.level
    return {
      level: next, round: startRound(next), revision: state.revision + 1,
      progress: clear ? { records: {}, streak: null } : progress,
    }
  }
  const next = roundReducer(round, action)
  if (next === round) return state
  if (next.board.status === 'won') {
    return {
      ...state, round: next, previousBest: progress.records[level.id],
      progress: recordWin(progress, level, next.board.moves),
    }
  }
  return { ...state, round: next }
}
