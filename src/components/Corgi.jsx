import { classic, puppy, trot } from '../art'
import Headwear from './Headwear'
import PixelBandana from './PixelBandana'
import Icon from './Icon'

// Every wearable shares the dog's idle motion. The outer pose handles steps
// and reactions independently, including during an interrupted walk.
export default function Corgi({ look, direction = 'down', round }) {
  const { classic: pixel, bandana, hat } = look
  const { cue, tick = 0 } = round ?? {}
  return (
    <span className="pose" data-cue={cue} data-beat={tick % 2}>
      <span className="costume">
        <img src={(pixel ? classic : puppy)[direction]} alt="" />
        {round && !pixel && <span className="trot"><img src={trot} alt="" /></span>}
        {pixel && <PixelBandana direction={direction} color={bandana} />}
        <Headwear hat={hat} pixel={pixel} />
      </span>
      {cue === 'bark' && <Icon key={tick} name="heart" />}
    </span>
  )
}
