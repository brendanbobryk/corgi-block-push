import assert from 'node:assert/strict'
import test from 'node:test'
import { achievements } from './achievements.js'
import { outfit } from './wardrobe.js'
import { solve } from './engine.js'
import { campaign, practice } from './levels.js'
import { sessionReducer as reduce } from './session.js'

const fresh = () => reduce({ revision: 0 }, { type: 'clear' })
const earned = state => achievements(state.progress).filter(item => item.earned).map(item => item.id)
const start = (state, level) => reduce(state, { type: 'start', level })
function win(state, level) {
  const playing = start(state, level)
  return solve(playing.round.board).reduce((s, direction) => reduce(s, { type: 'move', direction }), playing)
}

test('the three lessons award only their own badges and the playground counts for neither', () => {
  const initial = fresh()
  assert.equal(achievements(initial.progress).length, 14)
  const playing = win(initial, practice[3])
  assert.deepEqual(earned(playing), [])
  const lesson = win(playing, practice[0])
  assert.deepEqual(earned(lesson), ['adoption'])
  const first = reduce(start(lesson, practice[1]), { type: 'tap', index: 10 })
  const lost = reduce(reduce(first, { type: 'tap', index: 11 }), { type: 'tap', index: 12 })
  assert.equal(lost.round.board.status, 'lost')
  const done = reduce(win(win(lost, practice[1]), practice[2]), { type: 'bark' })
  assert.deepEqual(earned(done), ['adoption', 'potty'])
  assert.deepEqual(done.progress.milestones, initial.progress.milestones)
})

test('win, treat and star awards count replays but not stale inputs or automatic victory barks', () => {
  const initial = fresh()
  const first = win(initial, campaign[0])
  assert.deepEqual(earned(first), ['home', 'data'])
  const badges = achievements(first.progress)
  assert.deepEqual(badges.slice(0, 2).map(item => item.earned), [true, true])
  assert.deepEqual(badges.filter(b => !b.hidden && !b.earned), badges.slice(2, -3))
  assert.deepEqual(badges.slice(-3).map(item => item.id), ['bork', 'loaf', 'royal'])
  assert.equal(reduce(first, { type: 'move', direction: 'right' }), first)
  let state = first
  for (let i = 1; i < 10; i++) state = win(state, campaign[0])
  assert.deepEqual(earned(state), ['home', 'snack', 'cuddle', 'data'])
  assert.deepEqual(state.progress.milestones, { ...initial.progress.milestones, wins: 10, treats: 10 })
  for (const level of campaign.slice(1)) state = win(state, level)
  assert.deepEqual(earned(state), ['home', 'snack', 'cuddle', 'friend', 'data', 'royal'])
  assert.deepEqual(reduce(state, { type: 'clear' }).progress, initial.progress)
})

test('stopping a walk on the treat cannot grant a second pickup, and a hazard grants Yuckie!', () => {
  const level = { id: 'test', rows: ['CTH', '.X.', '...'] }
  const picked = reduce(start(fresh(), level), { type: 'tap', index: 2 })
  assert.equal(picked.round.cue, 'treat')
  const stopped = reduce(picked, { type: 'stop' })
  assert.equal(stopped.progress.milestones.treats, 1)
  const lost = reduce(stopped, { type: 'move', direction: 'down' })
  assert.deepEqual(earned(lost), ['yuck'])
  assert.equal(lost.progress.milestones.wins, 0)
  assert.equal(reduce(lost, { type: 'tap', index: 4 }), lost)
})

test('title, board and victory taps count toward Professional Borker', () => {
  let state = reduce(fresh(), { type: 'title' })
  for (let i = 0; i < 98; i++) state = reduce(state, { type: 'bark' })
  const playing = start(state, campaign[0])
  const tapped = reduce(playing, { type: 'tap', index: playing.round.board.dog })
  const won = win(tapped, campaign[0])
  assert.equal(won.progress.milestones.barks, 99)
  assert.deepEqual(earned(won), ['home', 'data'])
  assert.deepEqual(earned(reduce(won, { type: 'bark' })), ['home', 'bork', 'data'])
})

test('separate naps never add up to a five-minute rest or change a puzzle', () => {
  const idle = (state, seconds) => reduce(state, { type: 'idle', seconds })
  const initial = fresh()
  const title = reduce(initial, { type: 'title' })
  assert.equal(idle(title, 29), title)
  const asleep = idle(title, 30)
  assert.deepEqual(earned(asleep), ['nap'])
  assert.equal(asleep.round, title.round)
  const playing = start(asleep, campaign[0])
  for (let i = 0; i < 10; i++) assert.equal(idle(playing, 30), playing)
  assert.equal(idle(playing, 299), playing)
  const loaf = idle(playing, 300)
  assert.deepEqual(earned(loaf), ['nap', 'loaf'])
  assert.equal(loaf.round, playing.round)
  assert.equal(idle(loaf, 30), loaf)
  assert.deepEqual(reduce(loaf, { type: 'clear' }).progress, initial.progress)
})

test('idle milestones ignore practice, walks and results but count on daily puzzles', () => {
  const initial = fresh()
  const walking = reduce(initial, { type: 'tap', index: 6 })
  assert.ok(walking.round.path.length)
  const idle = { type: 'idle', seconds: 300 }
  for (const state of [start(initial, practice[0]), start(initial, practice[3]), walking, win(initial, campaign[0])]) {
    assert.equal(reduce(state, idle), state)
  }
  const daily = start(initial, { difficulty: 'Daily', rows: ['CTH', '...', '...'] })
  assert.deepEqual(earned(reduce(daily, idle)), ['nap', 'loaf'])
})

test('daily achievements use distinct dates, independent of streaks and stars', () => {
  let state = fresh()
  const daily = day => ({ id: 'daily:' + day, difficulty: 'Daily', rows: ['CTH', '...', '...'] })
  for (let i = 0; i < 30; i++) {
    const day = new Date(Date.UTC(2026, 0, 1 + 2 * i)).toISOString().slice(0, 10)
    state = win(state, daily(day))
    state = win(state, daily('2026-01-01'))
    assert.equal(state.progress.milestones.days.length, i + 1)
    assert.equal(earned(state).includes('habit'), i >= 6)
    assert.equal(earned(state).includes('dedicated'), i >= 29)
  }
  assert.equal(state.progress.streak.count, 1)
  assert.equal(earned(state).includes('data'), false)
})

test('removing the bandana keeps earned headwear and does not bypass locks', () => {
  const bare = { bandana: 'none', hat: 'none' }
  const crowned = { bandana: 'none', hat: 'crown' }
  assert.deepEqual(outfit(bare, []), bare)
  assert.deepEqual(outfit(crowned, []), bare)
  assert.deepEqual(outfit(crowned, [{ id: 'royal', earned: true }]), crowned)
  assert.deepEqual(outfit({}, []), { bandana: 'red', hat: 'none' })
})

test('wardrobe rewards require their badges even when a saved preference requests them', () => {
  const start = fresh()
  const earned = win(start, campaign[0])
  const chosen = { bandana: 'pink', hat: 'helmet' }
  const plain = { bandana: 'red', hat: 'none' }
  assert.deepEqual(outfit(chosen, achievements(start.progress)), plain)
  assert.deepEqual(outfit(chosen, achievements(earned.progress)), chosen)
  const next = { bandana: 'violet', hat: 'crown' }
  assert.deepEqual(outfit(next, achievements(earned.progress)), plain)
  const cleared = campaign.reduce(win, start)
  assert.deepEqual(outfit(next, achievements(cleared.progress)), next)
  const reset = reduce(cleared, { type: 'clear' })
  assert.deepEqual(outfit(next, achievements(reset.progress)), plain)
})
