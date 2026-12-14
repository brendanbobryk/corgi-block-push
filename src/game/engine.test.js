import assert from 'node:assert/strict'
import test from 'node:test'
import { createBoard, move, solve, walkTo } from './engine.js'
import { levels } from './levels.js'

const map = (...rows) => createBoard({ rows })

test('each playable map has its own save key and a winning route', () => {
  assert.equal(new Set(levels.map(level => level.id)).size, levels.length)
  for (const level of levels) {
    const board = createBoard(level)
    const path = solve(board)
    assert.ok(path, level.name)
    const result = path.reduce(move, board)
    assert.equal(result.status, 'won', level.name)
    assert.equal(result.moves, path.length, level.name)
    assert.deepEqual(solve(result), [])
    assert.equal(move(result, 'up'), result)
  }
})

test('rejects malformed maps before gameplay', () => {
  assert.throws(() => map('CTH', '...', '..'))
  assert.throws(() => map('CTH', '...', '..?'))
  assert.throws(() => map('CCH', 'T..', '...'))
  assert.throws(() => map('C.H', '...', '...'))
})

test('walls and boundaries do not count as moves or wrap around the board', () => {
  const left = map('TH.', 'C#.', '..#')
  const right = map('TH.', '.#C', '..#')
  assert.equal(move(left, 'left'), left)
  assert.equal(move(left, 'right'), left)
  assert.equal(move(right, 'right'), right)
  const top = move(left, 'up')
  const bottom = move(left, 'down')
  assert.equal(move(top, 'up'), top)
  assert.equal(move(bottom, 'down'), bottom)
  assert.equal(bottom.facing, 'down')
  assert.equal(bottom.moves, 1)
})

test('home is traversable before collecting the treat, but only wins after pickup', () => {
  const board = map('CHT', '###', '###')
  const early = move(board, 'right')
  assert.equal(early.dog, board.home)
  assert.equal(early.status, 'playing')
  const snack = move(early, 'right')
  assert.equal(snack.collected, true)
  assert.equal(snack.status, 'playing')
  assert.deepEqual(solve(board), ['right', 'right', 'left'])
  assert.equal(move(snack, 'left').status, 'won')
})

test('hints and taps preserve the preferred route when shortest paths tie', () => {
  const board = map('H..', '.C.', '..T')
  assert.deepEqual(walkTo(board, board.home), ['up', 'left'])
  assert.deepEqual(solve(board), ['down', 'right', 'up', 'up', 'left', 'left'])
})

test('custom maps can push crates beyond the first 32 cells', () => {
  const board = map('######', '######', '######', '######', '###TH#', '#.CB..')
  const route = solve(board)
  assert.deepEqual(route, ['right', 'up', 'right'])
  assert.equal(route.reduce(move, board).status, 'won')
})

test('pushing a crate preserves its identity and the prior board', () => {
  const board = map('BTH', 'CB.', '...')
  const prior = structuredClone(board)
  const pushed = move(board, 'right')
  assert.deepEqual(board, prior)
  assert.deepEqual(pushed.crates, [0, 5])
  assert.equal(pushed.dog, 4)
  assert.equal(pushed.moves, 1)
  assert.equal(pushed.facing, 'right')
  assert.equal(move(pushed, 'right'), pushed)
})

test('crates cannot enter another crate, wall, home, hazard, or uncollected treat', () => {
  for (const tile of ['B', '#', 'H', 'X', 'T']) {
    const board = map(tile === 'H' ? 'T..' : tile === 'T' ? 'H..' : 'HT.', 'CB' + tile, '...')
    assert.equal(move(board, 'right'), board)
  }
})

test('the square under a collected treat becomes available to crates', () => {
  const board = map('..C', '.BT', '..H')
  const back = ['down', 'up', 'left', 'left', 'down'].reduce(move, board)
  assert.equal(back.collected, true)
  assert.deepEqual(move(back, 'right').crates, [board.treat])
})

test('a hazard ends the round even with the treat', () => {
  const board = map('CTX', '##H', '...')
  const lost = ['right', 'right'].reduce(move, board)
  assert.equal(lost.status, 'lost')
  assert.equal(move(lost, 'down'), lost)
  assert.equal(solve(lost), null)
  assert.equal(solve(board), null)
})

test('a tap takes a shortest safe path around crates and hazards', () => {
  for (const tile of ['B', 'X']) {
    const board = map('.T.', 'C' + tile + '.', '##H')
    assert.deepEqual(walkTo(board, board.dog), [])
    assert.deepEqual(walkTo(board, 4), ['right'])
    assert.deepEqual(walkTo(board, 5), ['up', 'right', 'right', 'down'])
    assert.equal(walkTo(board, 6), null)
    assert.equal(walkTo(board, -1), null)
  }
})

test('only a direct adjacent tap can push or step into danger', () => {
  for (const tile of ['B', 'X']) {
    const board = map('C.' + tile + '..', '####.', 'T..H.', '#####', '#####')
    assert.equal(walkTo(board, 2), null)
    assert.equal(walkTo(board, 3), null)
    assert.deepEqual(walkTo(move(board, 'right'), 2), ['right'])
  }
})
