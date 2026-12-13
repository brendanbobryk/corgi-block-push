import test from 'node:test'
import assert from 'node:assert/strict'
import { createEffects } from './effects.js'

function harness(sampleRate) {
  const ctx = {
    sampleRate, currentTime: 0,
    createBuffer: (_, size) => {
      const data = new Float32Array(size)
      return { getChannelData: () => data }
    },
  }
  const calls = []
  const play = createEffects(ctx, {
    note() {},
    sample(at, buffer, level, rate) { calls.push({ at, buffer, level, rate }) },
  })
  return { ctx, calls, play }
}

test('arfs vary across taps and stay within the effects channel headroom', () => {
  for (const rate of [44100, 48000]) {
    const { ctx, calls, play } = harness(rate)
    for (let i = 0; i < 8; i++) {
      ctx.currentTime = i * .5
      play('bark')
      assert.notEqual(calls[i].buffer, calls[i - 1]?.buffer)
      const { buffer, level } = calls[i]
      const samples = buffer.getChannelData(0)
      let peak = 0
      for (const x of samples) peak = Math.max(peak, Math.abs(x * level))
      assert.ok(peak > .01 && peak < 1)
      assert.ok(Math.abs(samples.at(-1)) < .0001)
    }
  }
})

test('both tapped and victory arfs follow changes to the corgi without rebuilding voices', () => {
  const { ctx, calls, play } = harness(48000)
  for (const cue of ['bark', 'win']) {
    const voice = (gender, age) => {
      ctx.currentTime += 2
      play(cue, { gender, age })
      return calls.at(-1).rate
    }
    const male = voice('male', 'adult')
    const female = voice('female', 'adult')
    const malePup = voice('male', 'puppy')
    const femalePup = voice('female', 'puppy')
    assert.ok(male < 1 && female > 1)
    assert.ok(male < malePup && female < femalePup && malePup < femalePup)
  }
  assert.equal(calls.length, 8)
  assert.ok(new Set(calls.map(call => call.buffer)).size <= 3)
})

test('tapping the corgi during the victory arf plays only one bark', () => {
  const { ctx, calls, play } = harness(48000)
  play('win')
  assert.equal(calls.length, 1)
  const at = calls[0].at
  for (const offset of [-.1, 0, .1]) {
    ctx.currentTime = at + offset
    play('bark')
  }
  assert.equal(calls.length, 1)
  ctx.currentTime = at + .5
  play('bark')
  assert.equal(calls.length, 2)
})

test('walking reuses short, quiet footsteps with no clicks or consecutive repeats', () => {
  for (const rate of [44100, 48000]) {
    const { ctx, calls, play } = harness(rate)
    for (let i = 0; i < 16; i++) {
      ctx.currentTime = i * .15
      play('step')
      const { buffer, level } = calls[i]
      assert.notEqual(buffer, calls[i - 1]?.buffer)
      const samples = buffer.getChannelData(0)
      assert.ok(samples.length <= rate * .15)
      assert.ok(Math.abs(samples[0]) < .0001 && Math.abs(samples.at(-1)) < .0001)
      let peak = 0
      for (const x of samples) peak = Math.max(peak, Math.abs(x * level))
      assert.ok(peak > .01 && peak < .05)
    }
    assert.ok(new Set(calls.map(call => call.buffer)).size < calls.length)
  }
})
