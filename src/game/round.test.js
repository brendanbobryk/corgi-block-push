import assert from 'node:assert/strict'
import test from 'node:test'
import { roundReducer as reduce, saveSteps, startRound } from './round.js'

const right = { type: 'move', direction: 'right' }

test('save and resume preserve committed moves and crate positions', () => {
  const level = { rows: ['C.T', '.B.', '..H'] }
  const start = startRound(level)
  assert.deepEqual(saveSteps(start), [])
  const pushed = [right, { type: 'move', direction: 'down' }, right, right].reduce(reduce, start)
  assert.deepEqual(saveSteps(pushed), ['right', 'down', 'right'])
  const resumed = startRound(level, [...saveSteps(pushed), 'bogus', 'up'])
  assert.deepEqual(resumed.board, pushed.board)
  assert.deepEqual(saveSteps(resumed), saveSteps(pushed))
  assert.equal(reduce(pushed, { type: 'undo' }), pushed)
  assert.equal(reduce(resumed, { type: 'undo' }), resumed)
})

test('walking or tapping into a hazard ends the attempt and clears the saved route', () => {
  const level = { rows: ['CTX', '..H', '...'] }
  const start = startRound(level)
  const safe = reduce(start, right)
  assert.equal(safe.cue, 'treat')
  for (const action of [right, { type: 'tap', index: 2 }]) {
    const lost = reduce(safe, action)
    assert.equal(lost.cue, 'lose')
    assert.equal(lost.board.status, 'lost')
    assert.deepEqual(lost.route, [])
    assert.deepEqual(lost.path, [])
    assert.equal(reduce(lost, { type: 'undo' }), lost)
    assert.deepEqual(startRound(level, saveSteps(lost)), start)
  }
  assert.deepEqual(startRound(level, ['right', 'right', 'down']), start)
})

test('the loss flag alone blocks undo, hints, movement and saving earlier steps', () => {
  const active = reduce(startRound({ rows: ['C.T', '...', '..H'] }), right)
  const lost = { ...active, board: { ...active.board, status: 'lost' } }
  assert.equal(lost.route.length, 1)
  for (const type of ['undo', 'hint', 'tap', 'move']) {
    assert.equal(reduce(lost, { type, index: 2, direction: 'right' }), lost)
  }
  assert.deepEqual(saveSteps(lost), [])
})

test('a walk ignores stale ticks and stops on cancellation or manual movement', () => {
  const start = startRound({ rows: ['C.T', '...', '..H'] })
  const walking = reduce(start, { type: 'tap', index: start.board.home })
  const tick = { type: 'walk', tick: walking.tick }
  const next = reduce(walking, tick)
  assert.equal(next.board.moves, 2)
  assert.ok(next.path.length)
  assert.equal(reduce(next, tick), next)
  const stopped = reduce(walking, { type: 'stop' })
  assert.equal(reduce(stopped, tick), stopped)
  assert.deepEqual(reduce(walking, right).path, [])
})

test('a deadlocking push sticks and hints recommend restarting', () => {
  const start = startRound({ rows: ['H#T', 'CB.', '...'] })
  const pushed = reduce(start, right)
  assert.equal(pushed.cue, 'push')
  const blocked = reduce(pushed, { type: 'hint' })
  assert.equal(blocked.cue, 'blocked')
  assert.match(blocked.message, /restart/i)
  assert.doesNotMatch(blocked.message, /undo/i)
  assert.equal(reduce(blocked, { type: 'undo' }), blocked)
  assert.equal(blocked.board, pushed.board)
})

test('failed pushes distinguish distance from a blocked destination', () => {
  const start = startRound({ rows: ['C.B', '...', 'T.H'] })
  const tap = { type: 'tap', index: 2 }
  assert.match(reduce(start, tap).message, /beside/i)
  const adjacent = reduce(start, right)
  assert.match(reduce(adjacent, tap).message, /blocked/i)
})
