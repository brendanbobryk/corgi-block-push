import { memo, useLayoutEffect, useRef } from 'react'
import * as art from '../art'
import { neighbor } from '../game/engine.js'
import Icon from './Icon'
import Headwear from './Headwear'
import { position, useBoardMotion } from './useBoardMotion'
import './Board.css'

const Piece = memo(function Piece({ index, size, kind, src, children }) {
  return (
    <div className={'piece ' + kind} style={position(index, size)} data-cell={index}>
      {src && <img draggable="false" src={src} alt="" />}
      {children}
    </div>
  )
})

// Only the corgi can share a square with another visible piece.
function tileLabels({ size, home, treat, collected, walls, crates, hazards, dog }) {
  const labels = Array(size ** 2).fill('grass')
  labels[home] = 'home'
  if (!collected) labels[treat] = 'treat'
  for (const cell of walls) labels[cell] = 'hedge'
  for (const cell of crates) labels[cell] = 'crate'
  for (const cell of hazards) labels[cell] = 'poop'
  labels[dog] = labels[dog] === 'grass' ? 'corgi' : 'corgi on ' + labels[dog]
  return labels
}

const Tile = memo(function Tile({ index, size, label, current, paused, dispatch }) {
  const row = Math.floor(index / size) + 1
  const column = index % size + 1
  return (
    <button className="tile" data-at={index} aria-label={`Row ${row}, column ${column}, ${label}`}
      tabIndex={current ? 0 : -1}
      onClick={event => {
        // Assistive tech and keyboard clicks don't pass through the pointer gesture.
        if (!paused && event.detail === 0) dispatch({ type: 'tap', index })
      }} />
  )
})

const sparkCount = 7
const pickupSparks = (
  <span className="sparks" aria-hidden="true">
    {Array.from({ length: sparkCount }, (_, i) =>
      <i key={i} style={{ '--angle': (i * 360 / sparkCount) + 'deg' }} />)}
  </span>
)
const pawprints = [0, 1, 2].map(slot => (
  <span key={slot} className="piece trail"><Icon name="paw" /></span>
))

export default function Board({ round, dispatch, classic, hat, paused, motion }) {
  const { board, cue, tick, hint, path } = round
  const { size, walls, home, treat, dog, collected, hazards, crates, facing, status } = board
  const gesture = useRef(null)
  const tiles = useRef(null)
  const pups = classic ? art.classic : art.puppy
  const layer = useBoardMotion(board, motion)
  const destination = path.reduce((cell, dir) => neighbor(cell, dir, size), dog)
  const direction = status === 'playing' ? facing : 'down'
  const hintAngle = hint - dog === size ? 180 : hint - dog === -size ? 0 : hint > dog ? 90 : -90

  // Captured pointers can still deliver a release after the board becomes inert.
  useLayoutEffect(() => {
    if (paused) gesture.current = null
  }, [paused])

  function cancel(event) {
    if (event.pointerId === gesture.current?.id) gesture.current = null
  }

  function begin(event) {
    if (paused || !event.isPrimary || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    if (path.length) dispatch({ type: 'stop' })
  }

  function finish(event) {
    const start = gesture.current
    if (paused || event.pointerId !== start?.id) return
    gesture.current = null
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    const rect = tiles.current.getBoundingClientRect()
    if (Math.max(Math.abs(dx), Math.abs(dy)) > Math.min(22, rect.width / 16)) {
      const direction = Math.abs(dx) > Math.abs(dy)
        ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')
      dispatch({ type: 'move', direction })
    } else {
      const col = Math.floor((start.x - rect.left) / rect.width * size)
      const row = Math.floor((start.y - rect.top) / rect.height * size)
      if (row >= 0 && col >= 0 && row < size && col < size) {
        dispatch({ type: 'tap', index: row * size + col })
      }
    }
  }

  return (
    <div className="game-board" style={{ '--size': size }} role="group" aria-label="Puzzle board"
      onPointerDown={begin} onPointerUp={finish} onPointerCancel={cancel} onLostPointerCapture={cancel}
      onContextMenu={event => event.preventDefault()}>
      <img className="frame" src={art.frame} alt="" />
      <div className="field" ref={tiles}>
        <div className="tiles">
          {tileLabels(board).map((label, index) => (
            <Tile key={index} index={index} size={size} label={label}
              current={index === dog} paused={paused} dispatch={dispatch} />
          ))}
        </div>
        <div className="objects" aria-hidden="true" ref={layer}>
          {walls.map(index =>
            <Piece key={'hedge' + index} kind="hedge" index={index} size={size} src={art.hedge} />)}
          <Piece kind={'house' + (collected ? ' ready' : '')} index={home} size={size} src={art.house}>
            {collected && status === 'playing' && <span className="beacon"><Icon name="arrow" /></span>}
          </Piece>
          {hazards.map(index =>
            <Piece key={'hazard' + index} kind="hazard" index={index} size={size} src={art.poop} />)}
          {crates.map((index, i) =>
            <Piece key={'crate' + i} kind="crate" index={index} size={size} src={art.crate} />)}
          {!collected && <Piece kind="treat" index={treat} size={size} src={art.bone}>
            <i /><i /><i />
          </Piece>}
          {collected && motion && <Piece kind="pickup" index={treat} size={size} src={art.bone}>
            {pickupSparks}
          </Piece>}
          {motion && pawprints}
          {path.length > 0 && <Piece kind="destination" index={destination} size={size} />}
          <Piece key="dog" kind={'puppy ' + direction + (classic ? ' classic' : '')} index={dog} size={size}>
            <span className="pose" data-cue={cue} data-beat={tick % 2}>
              <img src={pups[direction]} alt="" />
              {!classic && <span className="trot"><img src={art.trot} alt="" /></span>}
              <Headwear hat={hat} />
              {cue === 'bark' && <Icon key={tick} name="heart" />}
            </span>
          </Piece>
          {hint != null && <Piece kind="hint-mark" index={hint} size={size}>
            <span style={{ transform: 'rotate(' + hintAngle + 'deg)' }}><Icon name="arrow" /></span>
          </Piece>}
        </div>
      </div>
    </div>
  )
}
