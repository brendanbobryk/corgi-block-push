import test from 'node:test'
import assert from 'node:assert/strict'
import { solve, createBoard } from './engine.js'
import { campaign, practice } from './levels.js'
import { minimum, hasCrown, nextLevel } from './progress.js'
import { sessionReducer as reduce } from './session.js'

test('a win records the score once and a replay preserves it until progress is cleared', () => {
  const level = campaign[0]
  const start = reduce({ revision: 0 }, { type: 'clear' })
  const win = solve(start.round.board).reduce((state, direction) => reduce(state, { type: 'move', direction }), start)
  assert.equal(win.progress.records[level.id], 7)
  assert.equal(reduce(win, { type: 'move', direction: 'left' }), win)
  const replay = reduce(win, { type: 'start', level })
  assert.equal(replay.progress, win.progress)
  assert.equal(replay.round.board.moves, 0)
  assert.deepEqual(reduce(replay, { type: 'clear' }).progress, { records: {}, streak: null })
})

test('practice, campaign and daily puzzles have independent endings', () => {
  assert.equal(nextLevel(campaign[0]), campaign[1])
  assert.equal(nextLevel(practice[0]), practice[1])
  assert.equal(nextLevel(campaign.at(-1)), null)
  assert.equal(nextLevel(practice.at(-1)), null)
  assert.equal(nextLevel({ difficulty: 'Daily' }), null)
})

test('the crown needs a perfect solution on each campaign puzzle and no other records', () => {
  const records = {}
  for (const level of campaign) {
    assert.equal(hasCrown(records), false)
    records[level.id] = solve(createBoard(level)).length
    assert.equal(minimum(level), records[level.id])
  }
  assert.equal(hasCrown(records), true)
  records.first += 1
  assert.equal(hasCrown(records), false)
})
