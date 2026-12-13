import { useLayoutEffect, useRef } from 'react'

export const STEP_MS = 176

export function position(index, size) {
  return { transform: 'translate(' + (index % size) * 100 + '%, ' + Math.floor(index / size) * 100 + '%)' }
}

// The reducer commits input immediately. Only the presentation waits for a stride.
// A short queue keeps quick turns on the grid, even when a second input arrives
// before the first paw lands. Web Animations overlay React's final positions.
function createPlayer(layer) {
  const dog = layer.querySelector('.puppy')
  const crates = [...layer.querySelectorAll('.crate')]
  const prints = layer.querySelectorAll('.trail')
  const pose = dog.querySelector('.pose')
  const sheet = pose.querySelector('.trot img')
  const queue = []
  let active = []

  function clearStride() {
    for (const animation of active) animation.cancel()
    active = []
    delete dog.dataset.stride
    delete dog.dataset.trotting
    for (const crate of crates) delete crate.dataset.push
  }

  function playNext() {
    clearStride()
    if (!queue.length) return

    const { from, to, pickup } = queue.shift()
    const undo = to.moves < from.moves
    const pushing = from.crates !== to.crates
    const timing = { duration: STEP_MS, fill: 'both' }
    const slide = (element, start, end) => element.animate(
      [position(start, to.size), position(end, to.size)],
      { ...timing, easing: pushing ? 'cubic-bezier(.36,.08,.53,1)' : 'cubic-bezier(.24,.19,.47,1)' },
    )

    // Face along the outgoing path on rewind and restore the saved facing at rest.
    dog.dataset.stride = undo ? from.facing : to.facing
    const travel = slide(dog, from.dog, to.dog)
    active.push(travel)
    // Hold stationary crates too. A queued push may have already changed their
    // logical destinations while the dog is still approaching them.
    crates.forEach((crate, i) => {
      active.push(slide(crate, from.crates[i], to.crates[i]))
      if (from.crates[i] !== to.crates[i] && !undo) crate.dataset.push = to.facing
    })

    // Each print lives across steps but never reappears from a restored save.
    if (!undo) {
      const mark = prints[from.moves % prints.length]
      mark.dataset.direction = to.facing
      const origin = position(from.dog, to.size)
      mark.animate([{ ...origin, opacity: .55 }, { ...origin, opacity: 0 }],
        { delay: 95, duration: 420, easing: 'ease-out' })
    }
    if (pickup) pickup.dataset.contact = 'arriving'

    // If the sheet is still loading, keep the standing sprite visible and
    // play the same short steps used by the pixel skin.
    if (sheet?.naturalWidth) {
      dog.dataset.trotting = ''
      active.push(sheet.animate(
        { transform: ['translateX(0)', 'translateX(-75%)'] },
        { ...timing, direction: undo ? 'reverse' : 'normal', easing: 'steps(4, jump-none)' },
      ))
    }
    const lift = pushing ? '-3%' : '-6%'
    active.push(pose.animate(
      { transform: ['translateY(0)', 'translateY(' + lift + ')', 'translateY(0)'] },
      { ...timing, duration: STEP_MS / 2, iterations: 2, easing: 'ease-in-out' },
    ))

    travel.onfinish = () => {
      if (active[0] === travel) playNext()
    }
    catchUp()
  }

  function catchUp() {
    // Finish outstanding steps faster during bursts; never delay the controls.
    const rate = 1 + queue.length
    for (const animation of active) animation.playbackRate = rate
  }

  function stop() {
    // A skipped pickup must not leave the biscuit on a cleared tile.
    for (const step of queue) {
      if (step.pickup) delete step.pickup.dataset.contact
    }
    queue.length = 0
    clearStride()
  }

  return {
    enqueue(from, to) {
      // Bound visual lag if input arrives faster than the display can paint.
      if (queue.length >= 3) stop()
      const pickup = !from.collected && to.collected ? layer.querySelector('.pickup') : null
      if (pickup) pickup.dataset.contact = 'waiting'
      queue.push({ from, to, pickup })
      if (active.length) catchUp()
      else playNext()
    },
    stop,
  }
}

export function useBoardMotion(board, enabled) {
  const layer = useRef(null)
  const previous = useRef(board)
  const player = useRef(null)

  useLayoutEffect(() => {
    if (!enabled || !layer.current.animate) return
    player.current = createPlayer(layer.current)
    return () => {
      player.current.stop()
      player.current = null
    }
  }, [enabled])

  useLayoutEffect(() => {
    const from = previous.current
    if (from.dog !== board.dog) player.current?.enqueue(from, board)
    previous.current = board
  }, [board])

  return layer
}
