import { corgiArt } from '../art'
import { emoteDurations } from '../game/emotes.js'
import Headwear from './Headwear'
import './HeadTilt.css'

// Keep the dressed torso planted. The bare chin overlaps the collar without
// rotating any of its fabric, and the hat rides the same pivot as the ears.
export default function HeadTilt({ look }) {
  const face = corgiArt({ ...look, bandana: 'none' }).down
  return (
    <span className="head-tilt" style={{ '--duration': emoteDurations.tilt + 'ms' }}>
      <img className="tilt-body" src={corgiArt(look).down} alt="" />
      <span className="tilt-pivot">
        <img src={face} alt="" />
        <Headwear hat={look.hat} pixel={look.classic} />
      </span>
    </span>
  )
}
