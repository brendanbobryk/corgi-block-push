import { emoteDurations } from '../game/emotes.js'
import Headwear from './Headwear'
import './HeadTilt.css'

// The first two cells are registered layers of the standing dog. They share
// one ground line with the outfit. Only the ears, face and hat follow the tilt.
export default function HeadTilt({ look, art }) {
  const fur = { backgroundImage: 'url(' + art.emotes + ')' }
  return (
    <span className="head-tilt" style={{ '--duration': emoteDurations.tilt + 'ms' }}>
      <span className="tilt-body" style={fur}>
        {art.scarves && <span className="emote-scarf" style={{ backgroundImage: 'url(' + art.scarves + ')' }} />}
      </span>
      <span className="tilt-pivot">
        <span className="tilt-face" style={fur} />
        <Headwear hat={look.hat} pixel={look.classic} />
      </span>
    </span>
  )
}
