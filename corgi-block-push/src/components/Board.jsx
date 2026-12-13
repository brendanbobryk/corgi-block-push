import { useLayoutEffect, useRef } from 'react'
import * as art from '../art'
import { neighbor } from '../game/engine.js'
import Icon from './Icon'
import { position, useBoardMotion } from './useBoardMotion'
import './Board.css'

function Piece({ index, size, kind, src, alt, children }) {
  return (
    <div className={'piece ' + kind} style={position(index, size)} data-cell={index}>
      {src && <img draggable="false" src={src} alt={alt} />}
      {children}
    </div>
  )
}

function Sparks({ count = 7 }) {
  return <span className="sparks" aria-hidden="true">
    {Array.from({ length: count }, (_, i) =>
      <i key={i} style={{ '--angle': (i * 360 / count) + 'deg' }} />)}
  </span>
}

export default function Board({ round, dispatch, classic, crowned, paused, motion }) {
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

  const description = Array.from({ length: size ** 2 }, (_, index) => {
    const items = []
    if (index === dog) items.push('corgi')
    if (index === home) items.push('home')
    if (index === treat && !collected) items.push('treat')
    if (walls.includes(index)) items.push('hedge')
    if (crates.includes(index)) items.push('crate')
    if (hazards.includes(index)) items.push('poop')
    return items.join(' on ') || 'grass'
  })

  return (
    <div className="game-board" style={{ '--size': size }} role="group" aria-label="Puzzle board"
      onPointerDown={begin} onPointerUp={finish} onPointerCancel={cancel} onLostPointerCapture={cancel}
      onContextMenu={event => event.preventDefault()}>
      <img className="frame" src={art.frame} alt="" />
      <div className="field" ref={tiles}>
        <div className="tiles">
          {description.map((label, index) => (
            <button key={index} className="tile" data-at={index}
              aria-label={'Row ' + (Math.floor(index / size) + 1) + ', column ' + (index % size + 1) + ', ' + label}
              tabIndex={index === dog ? 0 : -1}
              onClick={event => {
                // Assistive tech and keyboard clicks don't pass through the pointer gesture.
                if (!paused && event.detail === 0) dispatch({ type: 'tap', index })
              }} />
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
            <Sparks />
          </Piece>}
          {motion && [0, 1, 2].map(slot => (
            <span key={slot} className="piece trail"><Icon name="paw" /></span>
          ))}
          {path.length > 0 && <Piece kind="destination" index={destination} size={size} />}
          <Piece key="dog" kind={'puppy ' + direction + (classic ? ' classic' : '')} index={dog} size={size}>
            <span className="pose" data-cue={cue} data-beat={tick % 2}>
              <img src={pups[direction]} alt="" />
              {!classic && <span className="trot"><img src={art.trot} alt="" /></span>}
              {crowned && <Icon name="crown" />}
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
