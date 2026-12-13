import test from 'node:test'
import assert from 'node:assert/strict'
import { solve, createBoard } from './engine.js'
import { campaign, practice } from './levels.js'
import { minimum, campaignStats, nextLevel } from './progress.js'
import { savedRun, sessionReducer as reduce } from './session.js'

test('a win records the score once and a replay preserves it until progress is cleared', () => {
  const level = campaign[0]
  const start = reduce({ revision: 0 }, { type: 'clear' })
  const win = solve(start.round.board).reduce((state, direction) => reduce(state, { type: 'move', direction }), start)
  assert.equal(win.progress.records[level.id], 7)
  assert.equal(reduce(win, { type: 'move', direction: 'left' }), win)
  const replay = reduce(win, { type: 'start', level })
  assert.equal(replay.progress, win.progress)
  assert.equal(replay.round.board.moves, 0)
  assert.deepEqual(reduce(replay, { type: 'clear' }).progress, start.progress)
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
    assert.ok(campaignStats(records).stars < campaign.length)
    records[level.id] = solve(createBoard(level)).length
    assert.equal(minimum(level), records[level.id])
  }
  assert.equal(campaignStats(records).stars, campaign.length)
  records.first += 1
  assert.equal(campaignStats(records).stars, campaign.length - 1)
})

test('home stops auto-walk and selecting the same puzzle keeps committed moves', () => {
  const initial = reduce({ revision: 0 }, { type: 'clear' })
  const walking = reduce(initial, { type: 'tap', index: 6 })
  assert.ok(walking.round.path.length)
  const title = reduce(walking, { type: 'title' })
  assert.deepEqual(title.round.path, [])
  const resume = reduce(title, { type: 'select', level: title.level })
  assert.equal(resume.round.board, walking.round.board)
  assert.equal(reduce(resume, { type: 'walk', tick: walking.round.tick }), resume)
  const lesson = reduce(title, { type: 'select', level: practice[0] })
  assert.equal(lesson.atTitle, false)
  assert.equal(lesson.level, practice[0])
  assert.equal(lesson.round.board.moves, 0)
  assert.equal(lesson.progress, initial.progress)
})

test('home after a win offers the next puzzle, while a loss requires a fresh attempt', () => {
  const initial = reduce({ revision: 0 }, { type: 'clear' })
  const won = solve(initial.round.board).reduce((s, direction) => reduce(s, { type: 'move', direction }), initial)
  const hazard = reduce(won, { type: 'select', level: practice[1] })
  const right = { type: 'move', direction: 'right' }
  const lost = reduce(reduce(hazard, right), right)
  assert.equal(lost.round.board.status, 'lost')
  for (const [result, expected] of [[won, campaign[1]], [lost, practice[1]]]) {
    const title = reduce(result, { type: 'title' })
    assert.equal(title.atTitle, true)
    assert.equal(title.level, expected)
    assert.deepEqual(title.round.board, createBoard(expected))
    assert.deepEqual(savedRun(title), savedRun(result))
    assert.equal(title.progress.records.first, 7)
    const cleared = reduce(title, { type: 'clear' })
    assert.equal(cleared.atTitle, true)
    assert.deepEqual(savedRun(cleared), { id: 'first', steps: [] })
  }
})

test('feedback and menu navigation keep the same saved steps until a move commits', () => {
  const initial = reduce({ revision: 0 }, { type: 'clear' })
  const active = reduce(initial, { type: 'move', direction: 'right' })
  const { steps } = savedRun(active)
  const feedback = [
    { type: 'hint' }, { type: 'tap', index: active.round.board.dog },
    { type: 'move', direction: 'up' }, { type: 'title' }, { type: 'select', level: active.level },
  ]
  const resumed = feedback.reduce((state, action) => {
    const next = reduce(state, action)
    assert.equal(savedRun(next).steps, steps)
    return next
  }, active)
  const pushed = reduce(resumed, { type: 'move', direction: 'right' })
  assert.deepEqual(savedRun(pushed).steps, ['right', 'right'])
  assert.deepEqual(steps, ['right'])
})
