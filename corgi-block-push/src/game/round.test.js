import assert from 'node:assert/strict'
import test from 'node:test'
import { roundReducer as reduce, saveSteps, startRound } from './round.js'

const right = { type: 'move', direction: 'right' }

test('save and resume replay only successful moves and restore undo history', () => {
  const level = { rows: ['C.T', '.B.', '..H'] }
  const start = startRound(level)
  assert.deepEqual(saveSteps(start), [])
  const pushed = [right, { type: 'move', direction: 'down' }, right, right].reduce(reduce, start)
  assert.deepEqual(saveSteps(pushed), ['right', 'down', 'right'])
  const resumed = startRound(level, [...saveSteps(pushed), 'bogus', 'up'])
  assert.deepEqual(resumed.board, pushed.board)
  assert.deepEqual(resumed.history, pushed.history)
  assert.deepEqual(saveSteps(reduce(resumed, { type: 'undo' })), ['right', 'down'])
})

test('undo and resume both recover the last safe step after a hazard', () => {
  const level = { rows: ['CTX', '..H', '...'] }
  const safe = reduce(startRound(level), right)
  assert.equal(safe.cue, 'treat')
  const lost = reduce(safe, right)
  assert.equal(lost.cue, 'lose')
  assert.deepEqual(startRound(level, saveSteps(lost)).board, safe.board)
  const recovered = reduce(lost, { type: 'undo' })
  assert.deepEqual(recovered.board, safe.board)
  assert.equal(recovered.cue, 'undo')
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

test('hint suggests undo after a deadlocking push and recovers after undo', () => {
  const start = startRound({ rows: ['H#T', 'CB.', '...'] })
  const pushed = reduce(start, right)
  assert.equal(pushed.cue, 'push')
  const blocked = reduce(pushed, { type: 'hint' })
  assert.equal(blocked.cue, 'blocked')
  assert.match(blocked.message, /undo/i)
  const restored = reduce(blocked, { type: 'undo' })
  assert.equal(reduce(restored, { type: 'hint' }).cue, 'hint')
})

test('failed pushes distinguish distance from a blocked destination', () => {
  const start = startRound({ rows: ['C.B', '...', 'T.H'] })
  const tap = { type: 'tap', index: 2 }
  assert.match(reduce(start, tap).message, /beside/i)
  const adjacent = reduce(start, right)
  assert.match(reduce(adjacent, tap).message, /blocked/i)
})
