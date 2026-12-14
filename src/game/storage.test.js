import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { initSession, savedRun, sessionReducer as reduce } from './session.js'
import { achievements } from './achievements.js'
import { emptyMilestones, minimum, recordWin } from './progress.js'
import { dayStamp } from './daily.js'
import { campaign, practice } from './levels.js'
import { defaults, loadOptions, loadProgress, loadRun, store } from './storage.js'

beforeEach(t => {
  const data = new Map()
  const storage = { getItem: key => data.get(key) ?? null, setItem: (k, v) => data.set(k, v) }
  for (const [key, value] of Object.entries({
    localStorage: storage, window: { matchMedia: () => ({ matches: true }) },
  })) {
    const prior = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { configurable: true, value })
    t.after(() => {
      if (prior) Object.defineProperty(globalThis, key, prior)
      else delete globalThis[key]
    })
  }
})

test('legacy bestMoves survive reordering and only faster wins replace records', () => {
  localStorage.setItem('bestMoves', JSON.stringify({ 0: 4, 3: 32, 7: -1, 10: '20', unknown: 5 }))
  const saved = loadProgress()
  assert.deepEqual(saved.records, { 0: 4, 3: 32 })
  const level = campaign.find(item => item.id === '3')
  const improved = recordWin(saved, level, 25)
  assert.deepEqual(recordWin(improved, level, 30).records, { 0: 4, 3: 25 })
  assert.equal(saved.records[3], 32)
})

test('resume restores the matching level and rejects an expired daily', () => {
  const steps = ['right']
  store('session', { id: practice[0].id, steps })
  assert.deepEqual(loadRun(), { level: practice[0], steps })
  store('session', { id: 'daily:' + dayStamp(), steps })
  assert.equal(loadRun().level.difficulty, 'Daily')
  store('session', { id: 'daily:2000-01-01', steps })
  assert.deepEqual(loadRun(), { level: campaign[0], steps: [] })
})

test('daily streaks persist, count once, and ignore regular wins', () => {
  store('streak', { day: '2026-12-10', count: 2 })
  const daily = { id: 'daily:2026-12-11', difficulty: 'Daily' }
  const first = recordWin(loadProgress(), daily, 14)
  const replay = recordWin(first, daily, 12)
  assert.equal(replay.records[daily.id], 12)
  store('streak', recordWin(replay, campaign[0], 10).streak)
  assert.deepEqual(loadProgress().streak, { day: '2026-12-11', count: 3 })
})

test('corrupt or unavailable storage falls back to playable defaults', () => {
  localStorage.setItem('bestMoves', '{')
  store('streak', { day: '', count: 1 })
  store('options', { motion: 'yes', music: false })
  assert.deepEqual(loadProgress(), { records: {}, streak: null, milestones: emptyMilestones() })
  assert.deepEqual(loadOptions(), { ...defaults, motion: false, music: false })
  localStorage.getItem = localStorage.setItem = () => { throw new Error('Unavailable') }
  assert.equal(store('options', defaults), false)
  assert.deepEqual(loadOptions(), { ...defaults, motion: false })
  assert.deepEqual(loadRun(), { level: campaign[0], steps: [] })
})

test('launch waits for Play or Continue and preserves a saved push', () => {
  assert.equal(initSession().atTitle, true)
  const saved = { id: 'first', steps: ['right', 'right'] }
  store('session', saved)
  const title = initSession()
  assert.equal(title.atTitle, true)
  assert.deepEqual(savedRun(title), saved)
  for (const type of ['move', 'tap', 'walk', 'hint']) {
    assert.equal(reduce(title, { type, direction: 'left', index: 16 }), title)
  }
  const active = reduce(title, { type: 'select', level: campaign[0] })
  assert.equal(active.atTitle, false)
  assert.deepEqual(active.round.board.crates, [8, 18])
  assert.equal(active.round.board.moves, 2)
})

test('legacy bests, daily streak and a carried treat count once across reloads', () => {
  store('records', { first: 7, 0: 4, 'daily:2026-03-09': 16, 'daily:2026-03-01': 18 })
  store('streak', { day: '2026-03-09', count: 3 })
  store('session', { id: 'first', steps: ['up', 'up', 'right'] })
  const first = initSession()
  assert.equal(first.round.board.collected, true)
  const { milestones } = first.progress
  assert.deepEqual(milestones.days.toSorted(), ['2026-03-01', '2026-03-07', '2026-03-08', '2026-03-09'])
  assert.equal(milestones.wins, 5)
  assert.equal(milestones.treats, 6)
  store('milestones', milestones)
  store('records', first.progress.records)
  assert.deepEqual(initSession().progress, first.progress)
})

test('milestone storage rejects bogus counters, impossible days and duplicate dates', () => {
  store('streak', { day: '2026-02-29', count: 10 })
  store('milestones', {
    wins: '100', treats: 1.5, barks: -2, yuck: false, longestIdle: '300',
    days: ['2026-02-29', null, 2026, '2028-02-29', '2028-02-29'],
  })
  const { milestones, streak } = loadProgress()
  assert.equal(streak, null)
  assert.deepEqual(milestones, { ...emptyMilestones(), wins: 1, treats: 1, days: ['2028-02-29'] })
})

test('only completed idle milestones persist across reloads', () => {
  for (const longestIdle of [30, 300]) {
    store('milestones', { barks: 2, longestIdle })
    const { progress } = initSession()
    assert.deepEqual(progress.milestones, { ...emptyMilestones(), barks: 2, longestIdle })
    const earned = achievements(progress).filter(b => b.earned).map(b => b.id)
    assert.deepEqual(earned, longestIdle === 30 ? ['nap'] : ['nap', 'loaf'])
  }
  store('milestones', { barks: 2, longestIdle: 3000 })
  assert.deepEqual(loadProgress().milestones, { ...emptyMilestones(), barks: 2 })
})

test('existing stars and the crown immediately award their matching achievements', () => {
  store('records', Object.fromEntries(campaign.map(level => [level.id, minimum(level)])))
  const earned = achievements(loadProgress()).filter(b => b.earned).map(b => b.id)
  assert.deepEqual(earned, ['home', 'snack', 'cuddle', 'friend', 'data', 'royal'])
})

test('new wardrobe choices survive reloads and respect legacy crown preferences', () => {
  store('options', { classic: true, crown: false })
  assert.equal(loadOptions().hat, 'none')
  assert.equal(loadOptions().classic, true)
  for (const classic of [true, false]) {
    store('options', { crown: true, classic, bandana: 'violet', hat: 'helmet' })
    assert.equal(loadOptions().classic, classic)
    assert.equal(loadOptions().hat, 'helmet')
    assert.equal(loadOptions().bandana, 'violet')
    store('options', { classic, bandana: 'none', hat: 'helmet' })
    assert.equal(loadOptions().bandana, 'none')
    assert.equal(loadOptions().hat, 'helmet')
  }
  store('options', { hat: true, bandana: 'unknown' })
  assert.equal(loadOptions().hat, defaults.hat)
  assert.equal(loadOptions().bandana, defaults.bandana)
})

test('legacy saves and invalid corgi choices keep the adult male tricolor and current outfit', () => {
  const old = { classic: true, hat: 'helmet', bandana: 'teal', music: false }
  for (const saved of [old, { ...old, age: 'senior', gender: false, coat: ['orange'] }]) {
    store('options', saved)
    assert.deepEqual(loadOptions(), { ...old, motion: false, effects: true, gender: 'male', age: 'adult', coat: 'tricolor' })
  }
})

test('all sixteen corgi looks round-trip independently of outfits and sound preferences', () => {
  for (const classic of [true, false]) {
    for (const age of ['adult', 'puppy']) {
      for (const gender of ['male', 'female']) {
        for (const coat of ['tricolor', 'orange']) {
          const options = { ...defaults, classic, age, gender, coat, effects: false, bandana: 'none', hat: 'helmet' }
          store('options', options)
          assert.deepEqual(loadOptions(), options)
        }
      }
    }
  }
})
