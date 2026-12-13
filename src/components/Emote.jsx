import { emoteDurations } from '../game/emotes.js'
import { bandanas } from '../game/wardrobe.js'
import { corgiArt } from '../art'
import Headwear from './Headwear'
import './Emote.css'

// Each pair occupies adjacent square cells. Anchors are local to the frame,
// in percentages: dome center, diameter, angle, then scarf center, width, angle.
const firstFrame = { tilt: 0, twitch: 2, scratch: 4, yawn: 6, stretch: 8, sleep: 10 }
const art = {
  tilt:    [[56, 28, 60, -12, 59, 55, 40, -3], [56, 29, 62, 23, 54, 55, 40, 6]],
  twitch:  [[51, 25, 54, 0, 51, 42, 38, 0], [51, 25, 54, 0, 51, 42, 38, 0]],
  scratch: [[56, 30, 64, -30, 64, 53, 37, -17], [54, 29, 64, -29, 64, 52, 37, -15]],
  yawn:    [[51, 29, 62, 0, 52, 55, 41, 0], [51, 28, 62, 0, 52, 55, 41, 0]],
  stretch: [[70, 40, 55, 14, 59, 59, 36, 34], [69, 53, 53, 12, 58, 67, 32, 43]],
  sleep:   [[68, 47, 59, -7, 47, 64, 26, 69], [70, 56, 58, 0, 47, 63, 26, 72]],
}
const pixel = {
  tilt:    [[55, 34, 64, 0, 55, 58, 44, 0], [56, 33, 66, 19, 52, 60, 44, 7]],
  twitch:  [[50, 32, 60, 0, 50, 50, 46, 0], [50, 32, 60, 0, 50, 50, 46, 0]],
  scratch: [[55, 33, 68, -22, 62, 57, 41, -12], [52, 32, 68, -23, 60, 57, 41, -12]],
  yawn:    [[50, 33, 65, 0, 50, 58, 44, 0], [50, 32, 65, 0, 50, 57, 44, 0]],
  stretch: [[66, 40, 58, -4, 57, 59, 38, 29], [65, 49, 57, -4, 56, 67, 34, 30]],
  sleep:   [[63, 47, 59, -6, 45, 62, 29, 65], [65, 54, 57, 0, 46, 65, 28, 70]],
}

function anchor(x, y, width, angle) {
  return { left: x + '%', top: y + '%', width: width + '%', rotate: angle + 'deg' }
}

function Scarf({ color, blocky, rear, side, style }) {
  if (!color) return null
  return (
    <svg className="kerchief" style={style} viewBox="0 0 52 26"
      shapeRendering={blocky ? 'crispEdges' : undefined} strokeLinejoin="round"
      stroke={blocky ? '#291722' : '#32141a80'} strokeWidth={blocky ? 2 : 1}>
      {rear || side ? (
        <path fill={color} d="M2 8Q22 -2 44 5L51 13Q28 6 2 15Z" />
      ) : (
        <>
          <path fill={color} d="M2 2Q25 15 44 3L25 24Z" />
          <path fill="#2c061a65" stroke="none" d="M3 4Q23 18 42 6Q26 26 3 4Z" />
          <path fill="#fff5e860" stroke="none" d="M7 6Q23 13 36 8Q26 15 7 6Z" />
        </>
      )}
      {!side && <path fill={color} d="M40 5Q48 1 51 9L44 9L49 17Q41 16 40 10Q34 7 40 5Z" />}
    </svg>
  )
}

function Frame({ id, look, index, anchors, color, sheet }) {
  const [x, y, size, angle, sx, sy, width, turn] = anchors
  const small = look.age === 'puppy'
  const diameter = size * (small ? 1.06 : 1)
  const crown = look.hat === 'crown'
  const tilt = angle * Math.PI / 180
  const radius = crown ? diameter * (look.classic ? .39 : .335) : 0
  const hat = anchor(x + radius * Math.sin(tilt), y + (small ? 4 : 0) - radius * Math.cos(tilt),
    crown ? diameter * .49 : diameter, angle)
  const pos = (index % 4) * 100 / 3 + '% ' + Math.floor(index / 4) * 50 + '%'

  return (
    <span className="emote-frame" style={{ backgroundImage: 'url(' + sheet + ')', backgroundPosition: pos }}>
      <Scarf color={color} blocky={look.classic} rear={id === 'twitch'} side={id === 'sleep'}
        style={anchor(sx, sy + (small ? 5 : 0), width, turn)} />
      <span className="emote-cap" style={hat}><Headwear hat={look.hat} pixel={look.classic} /></span>
    </span>
  )
}

export default function Emote({ id, look }) {
  const sheet = corgiArt(look).emotes
  const frames = (look.classic ? pixel : art)[id]
  const start = firstFrame[id]
  const color = bandanas.find(item => item.id === look.bandana)?.color
  return (
    <span className={'emote ' + id} style={{ '--duration': emoteDurations[id] + 'ms' }}>
      {frames.map((anchors, i) =>
        <Frame key={i} id={id} look={look} anchors={anchors} index={start + i} color={color} sheet={sheet} />)}
      {id === 'sleep' && <span className="dream"><i>z</i><i>z</i><i>Z</i></span>}
    </span>
  )
}
