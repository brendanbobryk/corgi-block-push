import { createBoard, solve } from './engine.js'

export function dayStamp(date = new Date()) {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function streakAfter(previous, day) {
  if (previous?.day === day) return previous
  // Date-only ISO strings parse at UTC midnight, even across local DST changes.
  const consecutive = previous && Date.parse(day) - Date.parse(previous.day) === 86_400_000
  return { day, count: consecutive ? previous.count + 1 : 1 }
}

// A local Park–Miller sequence gives everyone on the same date the same puzzle.
function generateRows(day) {
  let seed = Number(day.replaceAll('-', ''))
  const draw = cells => {
    seed = (seed * 48271) % 2147483647
    return cells.splice(seed % cells.length, 1)[0]
  }

  for (let attempt = 0; attempt < 64; attempt++) {
    const tiles = Array(25).fill('.')
    const inner = [6, 7, 8, 11, 12, 13, 16, 17, 18]
    tiles[draw(inner)] = 'B'
    tiles[draw(inner)] = 'B'
    const empty = Array.from(tiles.keys()).filter(i => tiles[i] === '.')
    for (const tile of 'CTHX#####') tiles[draw(empty)] = tile

    const rows = tiles.join('').match(/.{5}/g)
    const board = createBoard({ rows })
    // Reject maps solvable with fixed crates or impossible even without them
    // before searching the much larger space of possible pushes.
    if (solve({ ...board, walls: [...board.walls, ...board.crates], crates: [] })) continue
    if (!solve({ ...board, crates: [] })) continue
    if (solve(board)?.length >= 9) return rows
  }
  return ['..##T', 'H.B..', '...B.', '...#X', 'C.##.']
}

// Reopening the level picker shouldn't generate and solve today's puzzle again.
let cachedDaily
export function dailyLevel(day = dayStamp()) {
  const id = `daily:${day}`
  if (cachedDaily?.id !== id) {
    const rows = Object.freeze(generateRows(day))
    cachedDaily = Object.freeze({ id, name: 'Daily', difficulty: 'Daily', rows })
  }
  return cachedDaily
}
