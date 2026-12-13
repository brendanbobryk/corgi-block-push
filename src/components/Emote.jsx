import { emoteDurations } from '../game/emotes.js'
import { corgiArt } from '../art'
import Headwear from './Headwear'
import './Emote.css'

// Body and scarf share the same two adjacent atlas cells for each pose.
// Headwear anchors give the dome center and diameter in %, then angle in degrees.
const firstFrame = { twitch: 2, scratch: 4, yawn: 6, stretch: 8, sleep: 10 }
const art = {
  twitch:  [[51, 25, 54, 0], [51, 25, 54, 0]],
  scratch: [[56, 30, 64, -30], [54, 29, 64, -29]],
  yawn:    [[51, 29, 62, 0], [51, 28, 62, 0]],
  stretch: [[70, 40, 55, 14], [69, 53, 53, 12]],
  sleep:   [[68, 47, 59, -7], [70, 56, 58, 0]],
}
const pixel = {
  twitch:  [[50, 30, 64, 0], [50, 30, 64, 0]],
  scratch: [[55, 34, 71, -17], [54, 35, 71, -21]],
  yawn:    [[50, 35, 70, 0], [50, 36, 70, 0]],
  stretch: [[66, 38, 61, -6], [66, 49, 61, -4]],
  sleep:   [[67, 47, 57, -5], [67, 53, 57, 0]],
}
const puppyPixel = {
  stretch: [[65, 38, 62, -6], [65, 49, 62, -4]],
  sleep:   [[64, 48, 59, -5], [64, 54, 59, 0]],
}

function hatPosition(look, [x, y, size, angle], small) {
  const diameter = size * (small ? 1.06 : 1)
  const crown = look.hat === 'crown'
  const radians = angle * Math.PI / 180
  const radius = crown ? diameter * (look.classic ? .39 : .335) : 0
  return {
    left: x + radius * Math.sin(radians) + '%',
    top: y + (small ? 4 : 0) - radius * Math.cos(radians) + '%',
    width: (crown ? diameter * .49 : diameter) + '%',
    rotate: angle + 'deg',
  }
}

export default function Emote({ id, look }) {
  const { emotes, scarves } = corgiArt(look)
  const puppy = look.age === 'puppy'
  const fitted = look.classic && puppy && puppyPixel[id]
  const frames = fitted || (look.classic ? pixel : art)[id]
  return (
    <span className={'emote ' + id} style={{ '--duration': emoteDurations[id] + 'ms' }}>
      {frames.map((anchor, i) => {
        const index = firstFrame[id] + i
        const position = (index % 4) * 100 / 3 + '% ' + Math.floor(index / 4) * 50 + '%'
        return (
          <span key={i} className="emote-frame" style={{ backgroundImage: 'url(' + emotes + ')', backgroundPosition: position }}>
            {look.bandana !== 'none' && <span className="emote-scarf" style={{ backgroundImage: 'url(' + scarves + ')' }} />}
            {look.hat !== 'none' && (
              <span className="emote-cap" style={hatPosition(look, anchor, puppy && !fitted)}>
                <Headwear hat={look.hat} pixel={look.classic} />
              </span>
            )}
          </span>
        )
      })}
      {id === 'sleep' && <span className="dream"><i>z</i><i>z</i><i>Z</i></span>}
    </span>
  )
}
