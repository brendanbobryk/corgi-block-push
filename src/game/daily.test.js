import assert from 'node:assert/strict'
import test from 'node:test'
import { dailyLevel, dayStamp, streakAfter } from './daily.js'
import { createBoard, move, solve } from './engine.js'

test('dayStamp follows local midnight and pads the month and day', () => {
  assert.equal(dayStamp(new Date(2026, 0, 2, 0, 0)), '2026-01-02')
  assert.equal(dayStamp(new Date(2026, 0, 2, 23, 59)), '2026-01-02')
})

test('daily puzzles are stable by day and independent of call order', () => {
  const today = dailyLevel('2026-12-11')
  assert.equal(today.name, 'Daily')
  assert.equal(today.difficulty, 'Daily')
  assert.equal(today.id, 'daily:2026-12-11')
  assert.deepEqual(today.rows, ['#.#H.', '.#...', '.B#..', '.CB..', '#X..T'])
  assert.equal(dailyLevel('2026-12-11'), today)
  assert.notDeepEqual(today.rows, dailyLevel('2026-12-12').rows)
  assert.deepEqual(today, dailyLevel('2026-12-11'))
})

test('daily puzzles, including the fallback, require a push and at least nine moves', () => {
  const days = Array.from({ length: 31 }, (_, i) => dayStamp(new Date(2026, 4, i + 1)))
  for (const day of days) {
    const board = createBoard(dailyLevel(day))
    assert.equal(board.size, 5)
    assert.equal(board.crates.length, 2)
    assert.equal(board.hazards.length, 1)
    assert.ok(board.walls.length > 0)
    const path = solve(board)
    assert.ok(path?.length >= 9, day)
    assert.equal(path.reduce(move, board).status, 'won', day)
    const fixed = { ...board, walls: [...board.walls, ...board.crates], crates: [] }
    assert.equal(solve(fixed), null, day)
  }
})

test('daily streaks start at one, count once a day and restart after a gap', () => {
  const first = streakAfter(null, '2026-12-31')
  assert.deepEqual(first, { day: '2026-12-31', count: 1 })
  const next = streakAfter(first, '2027-01-01')
  assert.deepEqual(next, { day: '2027-01-01', count: 2 })
  assert.deepEqual(streakAfter(next, next.day), next)
  assert.deepEqual(streakAfter(next, '2027-01-03'), { day: '2027-01-03', count: 1 })
})

test('daylight saving and leap day transitions still count as consecutive days', () => {
  for (const [from, to] of [
    ['2026-03-08', '2026-03-09'],
    ['2026-11-01', '2026-11-02'],
    ['2028-02-29', '2028-03-01'],
  ]) {
    assert.deepEqual(streakAfter({ day: from, count: 3 }, to), { day: to, count: 4 })
  }
})
