import { initSession, savedRun, sessionReducer as reduce } from './session.js'
import { recordWin } from './progress.js'
import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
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
  assert.deepEqual(loadProgress(), { records: {}, streak: null })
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
