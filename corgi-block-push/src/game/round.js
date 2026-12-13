import { createBoard, move, solve, walkTo } from './engine.js'

// The exact same transition handles swipes, keys, walking and replayed saves.
export function startRound(level, steps = []) {
  let board = createBoard(level)
  // Keep the existing save format with one direction per successful step.
  const route = []
  for (const direction of steps) {
    const next = move(board, direction)
    // A saved route that ends in defeat must never resume one move before it.
    if (next.status === 'lost') return startRound(level)
    if (next === board || next.status !== 'playing') break
    route.push(direction)
    board = next
  }
  return { board, route, path: [], cue: null, tick: 0 }
}

function announce(round, cue, extra = {}) {
  return {
    ...round, path: [], hint: null, message: null,
    tick: round.tick + 1, cue, ...extra,
  }
}

function step(round, direction, path = []) {
  const { board, route } = round
  const next = move(board, direction)
  if (next === board) return announce(round, 'blocked')

  let cue = 'step'
  if (next.status === 'won') cue = 'win'
  else if (next.status === 'lost') cue = 'lose'
  else if (!board.collected && next.collected) cue = 'treat'
  else if (next.crates !== board.crates) cue = 'push'

  return announce(round, cue, {
    board: next,
    route: next.status === 'playing' ? [...route, direction] : [],
    path: next.status === 'playing' ? path : [],
    message: !next.collected && next.dog === next.home ? 'Find the treat first!' : null,
  })
}

export function roundReducer(round, action) {
  const { board, path } = round
  if (board.status !== 'playing') return round
  switch (action.type) {
    case 'move':
      return step(round, action.direction)
    case 'tap': {
      const route = walkTo(board, action.index)
      if (!route) {
        const { dog, size } = board
        const { index } = action
        let message = 'No clear path. Try a push!'
        if (board.walls.includes(index)) message = null
        if (board.crates.includes(index)) {
          const dx = Math.abs(index % size - dog % size)
          const dy = Math.abs(Math.floor(index / size) - Math.floor(dog / size))
          message = dx + dy === 1 ? 'That crate is blocked!' : 'Stand beside a crate to push it.'
        }
        return announce(round, 'blocked', { message })
      }
      if (!route.length) return announce(round, 'bark')
      return step(round, route[0], route.slice(1))
    }
    case 'walk':
      return path.length && action.tick === round.tick ? step(round, path[0], path.slice(1)) : round
    case 'stop':
      return path.length ? { ...round, path: [] } : round
    case 'hint': {
      const route = solve(board)
      if (!route) return announce(round, 'blocked', { message: 'No route left. Restart the level.' })
      const direction = route[0]
      const hint = move(board, direction).dog
      const verb = board.crates.includes(hint) ? 'Push' : 'Move'
      return announce(round, 'hint', { hint, message: verb + ' ' + direction + '!' })
    }
    default:
      return round
  }
}

export function saveSteps({ route, board }) {
  return board.status === 'playing' ? route : []
}
