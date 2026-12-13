import { nextLevel, recordWin } from './progress.js'
import { roundReducer, saveSteps, startRound } from './round.js'
import { loadProgress, loadRun } from './storage.js'
import { campaign } from './levels.js'

export function initSession() {
  const { level, steps } = loadRun()
  return { atTitle: true, level, round: startRound(level, steps), progress: loadProgress(), revision: 0 }
}

// Returning home and reopening the app must offer the same puzzle.
function continueLevel({ level, round }) {
  return round.board.status === 'won' ? nextLevel(level) ?? level : level
}

export function savedRun(state) {
  return { id: continueLevel(state).id, steps: saveSteps(state.round) }
}

export function sessionReducer(state, action) {
  const { level, round, progress } = state
  if (action.type === 'title') {
    if (state.atTitle) return state
    const next = continueLevel(state)
    return {
      ...state, atTitle: true, level: next,
      round: round.board.status === 'playing' ? { ...round, path: [], cue: null } : startRound(next),
    }
  }
  if (action.type === 'select' && action.level.id === level.id && round.board.status === 'playing') {
    return { ...state, atTitle: false }
  }
  if (action.type === 'start' || action.type === 'select' || action.type === 'clear') {
    const clear = action.type === 'clear'
    const next = clear ? campaign[0] : action.level
    return {
      atTitle: clear && Boolean(state.atTitle),
      level: next, round: startRound(next), revision: state.revision + 1,
      progress: clear ? { records: {}, streak: null } : progress,
    }
  }
  if (state.atTitle) return state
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
