import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// Each WebP carries its canvas size even when the border pixels are transparent.
// Catch missing layers and misaligned frames without a browser or image library.
function canvas(path) {
  const bytes = readFileSync(new URL(path + '.webp', import.meta.url))
  switch (bytes.toString('ascii', 12, 16)) {
    case 'VP8X': return [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1]
    case 'VP8L': {
      const bits = bytes.readUInt32LE(21)
      return [(bits & 16383) + 1, ((bits >>> 14) & 16383) + 1]
    }
    default: assert.fail('Expected transparent WebP artwork for ' + path)
  }
}

test('both builds share a grid with their bare face, outfits and emote layers', () => {
  for (const style of ['', 'retro-']) {
    const poses = ['down', 'right', 'up', 'welcome']
    if (!style) poses.push('trot')
    for (const folder of ['', 'pup/', 'orange/', 'pup-orange/']) {
      const dog = folder + style
      const scarves = (folder.startsWith('pup') ? 'pup/' : '') + style + 'scarves'
      const atlas = canvas(dog + 'emotes')
      // HeadTilt aligns each cell to the native height of the standing sprite.
      const [cell, height] = style ? [132, 126] : [284, 265]
      assert.deepEqual(atlas, [4 * cell, 3 * cell])
      assert.equal(canvas(dog + 'down')[1], height)
      for (const build of ['', 'lean/']) {
        assert.deepEqual(canvas(build + dog + 'emotes'), atlas)
        assert.deepEqual(canvas(build + scarves), atlas)
        for (const pose of poses) {
          const size = canvas(dog + pose)
          assert.deepEqual(canvas(build + dog + pose), size)
          assert.deepEqual(canvas(build + dog + 'bare-' + pose), size)
        }
      }
    }
  }
})
