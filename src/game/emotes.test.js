import test from 'node:test'
import assert from 'node:assert/strict'
import { emoteDurations, watchIdle } from './emotes.js'

// A visible page with a controllable monotonic clock and exactly one timer.
function page(motion = true, between = null) {
  let now = 0, timer
  const view = Object.assign(new EventTarget(), {
    document: new EventTarget(),
    performance: { now: () => now },
    setTimeout(fn, delay) {
      assert.equal(timer, undefined)
      timer = { at: now + delay, fn }
      return timer
    },
    clearTimeout(id) {
      if (timer === id) timer = undefined
    },
  })
  const poses = [], actions = []
  const stop = watchIdle(view, { motion, between, show: pose => poses.push(pose), dispatch: action => actions.push(action) })
  function advance(ms) {
    const end = now + ms
    while (timer && timer.at <= end) {
      const { at, fn } = timer
      now = at
      timer = undefined
      fn()
    }
    now = end
  }
  function hide(hidden) {
    view.document.hidden = hidden
    view.document.dispatchEvent(new Event('visibilitychange'))
  }
  return { poses, actions, advance, hide, stop, input: type => view.dispatchEvent(new Event(type)) }
}

test('each pose plays once before the uninterrupted nap and both idle awards', () => {
  const { advance, actions, poses, stop } = page()
  advance(30_000 - emoteDurations.yawn)
  assert.equal(poses.at(-1), 'yawn')
  assert.deepEqual(poses.filter(Boolean).sort(), ['scratch', 'stretch', 'tilt', 'twitch', 'yawn'])
  advance(emoteDurations.yawn - 1)
  assert.deepEqual(actions, [])
  advance(1)
  assert.equal(poses.at(-1), 'sleep')
  advance(269_999)
  assert.deepEqual(actions, [{ type: 'idle', seconds: 30 }])
  advance(1)
  assert.deepEqual(actions[1], { type: 'idle', seconds: 300 })
  advance(600_000)
  assert.equal(actions.length, 2)
  assert.equal(poses.at(-1), 'sleep')
  stop()
})

test('input wakes the dog immediately and separate naps never earn the long idle award', () => {
  const { advance, actions, poses, input, stop } = page(false)
  for (const event of ['keydown', 'click', 'pointerdown']) {
    advance(299_999)
    assert.equal(poses.at(-1), 'sleep')
    input(event)
    assert.equal(poses.at(-1), null)
  }
  advance(300_000) // Still holding a pointer.
  input('pointerup')
  advance(30_000)
  assert.deepEqual(poses.filter(Boolean), Array(4).fill('sleep'))
  assert.deepEqual(actions.map(a => a.seconds), [30, 30, 30, 30])
  stop()
})

test('background time, restored pages and discarded observers never carry over idle time', () => {
  const { advance, actions, input, hide, stop } = page()
  advance(29_999)
  hide(true)
  advance(300_000)
  hide(false)
  advance(29_999)
  input('pagehide')
  advance(300_000)
  input('pageshow')
  advance(29_999)
  stop()
  input('click')
  advance(300_000)
  assert.deepEqual(actions, [])
})

test('title head tilt starts and ends with the same standing pose', () => {
  const { advance, poses, stop } = page(true, 'stand')
  advance(27_000)
  const tilt = poses.indexOf('tilt')
  assert.equal(poses[tilt - 1], 'stand')
  assert.equal(poses[tilt + 1], 'stand')
  stop()
})
