import { countEvent, emptyMilestones, nextLevel, recordIdle, recordWin } from './progress.js'
import { roundReducer, saveSteps, startRound } from './round.js'
import { loadProgress, loadRun } from './storage.js'
import { campaign } from './levels.js'

export function initSession() {
  const { level, steps } = loadRun()
  const round = startRound(level, steps)
  const progress = loadProgress(level.difficulty !== 'Practice' && round.board.collected)
  return { atTitle: true, level, round, progress, revision: 0 }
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
  if (action.type === 'idle') {
    const resting = round.board.status === 'playing' && !round.path.length
    if (!state.atTitle && (!resting || level.difficulty === 'Practice')) return state
    const updated = recordIdle(progress, action.seconds)
    return updated === progress ? state : { ...state, progress: updated }
  }
  if (action.type === 'bark' && (state.atTitle || level.difficulty !== 'Practice')) {
    return { ...state, progress: countEvent(progress, 'barks') }
  }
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
      progress: clear ? { records: {}, streak: null, milestones: emptyMilestones() } : progress,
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
  let updated = progress
  if (level.difficulty !== 'Practice' && next.tick !== round.tick) {
    if (next.cue === 'bark') updated = countEvent(progress, 'barks')
    if (!round.board.collected && next.board.collected) updated = countEvent(progress, 'treats')
    if (next.board.status === 'lost' && next.board.hazards.includes(next.board.dog)) {
      updated = countEvent(progress, 'yuck')
    }
  }
  return { ...state, round: next, progress: updated }
}
