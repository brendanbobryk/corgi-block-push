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

test('restarting a failed puzzle resets every move and preserves earlier records', () => {
  const level = practice[1]
  const progress = { records: { first: 7 }, streak: null }
  const start = reduce({ revision: 0, progress }, { type: 'start', level })
  const right = { type: 'move', direction: 'right' }
  const lost = reduce(reduce(start, right), right)
  assert.equal(lost.round.board.status, 'lost')
  assert.equal(reduce(lost, { type: 'undo' }), lost)
  const retry = reduce(lost, { type: 'start', level })
  assert.deepEqual(retry.round, start.round)
  assert.equal(retry.progress, progress)
})

test('only restarting the attempt resets a bad push, with best scores intact', () => {
  const level = { id: 'crate', rows: ['H#T', 'CB.', '...'] }
  const progress = { records: { crate: 5 }, streak: null }
  const restart = { type: 'start', level }
  const initial = reduce({ revision: 0, progress }, restart)
  const pushed = reduce(initial, { type: 'move', direction: 'right' })
  assert.equal(pushed.round.cue, 'push')
  assert.equal(reduce(pushed, { type: 'undo' }), pushed)
  const retry = reduce(pushed, restart)
  assert.deepEqual(retry.round, initial.round)
  assert.equal(retry.progress, progress)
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
