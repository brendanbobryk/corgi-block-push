import { corgiArt } from '../art'
import Headwear from './Headwear'
import Emote from './Emote'
import HeadTilt from './HeadTilt'
import Icon from './Icon'

// Every wearable shares the dog's idle motion. The outer pose handles steps
// and reactions independently, including during an interrupted walk.
export default function Corgi({ look, direction = 'down', round, emote, replay }) {
  const { classic: pixel, hat } = look
  const art = corgiArt(look)
  const tilting = emote === 'tilt'
  const { cue, tick = 0 } = round ?? {}
  return (
    <span className="pose" data-age={look.age} data-gender={look.gender} data-emote={emote}
      data-cue={cue} data-beat={tick % 2}>
      <span className="costume">
        {tilting ? <HeadTilt key={replay} look={look} art={art} /> : (
          <>
            <img src={art[direction]} alt="" />
            {round && art.trot && <span className="trot"><img src={art.trot} alt="" /></span>}
            <Headwear hat={hat} pixel={pixel} />
          </>
        )}
      </span>
      {emote && !tilting && <Emote key={replay ?? emote} id={emote} look={look} />}
      {cue === 'bark' && <Icon key={tick} name="heart" />}
    </span>
  )
}
