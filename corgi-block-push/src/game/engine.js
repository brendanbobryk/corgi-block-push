// Positions are row-major indexes. Static tiles can be shared by every move and undo.
export function createBoard({ rows }) {
  const size = rows.length
  const tiles = rows.join('')
  if (rows.some(row => row.length !== size || /[^.#CBTHX]/.test(row))) {
    throw new Error('Expected a square map of known tiles')
  }

  const positions = symbol => {
    const result = []
    for (let i = 0; i < tiles.length; i++) {
      if (tiles[i] === symbol) result.push(i)
    }
    return result
  }
  const single = symbol => {
    const matches = positions(symbol)
    if (matches.length !== 1) throw new Error(`Expected one ${symbol} tile`)
    return matches[0]
  }

  return {
    size,
    walls: positions('#'),
    crates: positions('B'),
    dog: single('C'),
    home: single('H'),
    treat: single('T'),
    hazards: positions('X'),
    collected: false,
    status: 'playing',
    facing: 'down',
    moves: 0,
  }
}

export function neighbor(index, direction, size) {
  switch (direction) {
    case 'up': return index >= size ? index - size : -1
    case 'down': return index + size < size * size ? index + size : -1
    case 'left': return index % size !== 0 ? index - 1 : -1
    case 'right': return index % size !== size - 1 ? index + 1 : -1
    default: return -1
  }
}

export function move(board, direction) {
  if (board.status !== 'playing') return board

  const { size, walls, home, treat, hazards } = board
  const dog = neighbor(board.dog, direction, size)
  if (dog === -1 || walls.includes(dog)) return board

  let crates = board.crates
  const pushed = crates.indexOf(dog)
  if (pushed !== -1) {
    const beyond = neighbor(dog, direction, size)
    if (beyond === -1 || walls.includes(beyond) || crates.includes(beyond)
      || hazards.includes(beyond) || home === beyond || (!board.collected && treat === beyond)) {
      return board
    }
    // Preserve each crate's place in the array so its sprite can slide between cells.
    crates = [...crates]
    crates[pushed] = beyond
  }

  const collected = board.collected || dog === treat
  let status = 'playing'
  if (hazards.includes(dog)) status = 'lost'
  else if (dog === home && collected) status = 'won'

  return { ...board, dog, crates, collected, status, facing: direction, moves: board.moves + 1 }
}

// Facing, move count and the identities of individual crates don't affect future moves.
function key(board) {
  return `${board.dog}:${board.collected}:${[...board.crates].sort()}`
}

// Breadth-first search gives a shortest sequence of steps, including any pushes.
// Retain parent links instead of copying the path for every candidate.
function search(start, finish, allowed) {
  const queue = [{ board: start }]
  const seen = new Set([key(start)])
  for (let i = 0; i < queue.length; i++) {
    const node = queue[i]
    if (finish(node.board)) {
      const path = []
      for (let step = node; step.parent; step = step.parent) path.push(step.direction)
      return path.reverse()
    }

    for (const direction of ['up', 'down', 'left', 'right']) {
      const board = move(node.board, direction)
      if (board === node.board || !allowed(board)) continue
      const id = key(board)
      if (seen.has(id)) continue
      seen.add(id)
      queue.push({ board, direction, parent: node })
    }
  }
  return null
}

export function solve(board) {
  return search(board, next => next.status === 'won', next => next.status !== 'lost')
}

export function walkTo(board, targetIndex) {
  // A direct tap on an adjacent crate or hazard is intentional. Never take
  // either action as a side effect of walking to a more distant destination.
  return search(
    board,
    next => next.dog === targetIndex,
    next => (next.crates === board.crates && next.status !== 'lost')
      || (next.moves === board.moves + 1 && next.dog === targetIndex),
  )
}
