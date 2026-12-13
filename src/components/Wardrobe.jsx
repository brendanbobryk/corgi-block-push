import { useState } from 'react'
import { classic, puppy } from '../art'
import { available, bandanas, hats } from '../game/wardrobe.js'
import Dialog from './Dialog'
import Headwear from './Headwear'
import Icon from './Icon'
import './Wardrobe.css'

const hints = {
  home: 'Finish a level or daily puzzle for pink.',
  snack: 'Collect 10 treats for violet.',
  data: 'A secret badge unlocks the helmet.',
  royal: 'Earn all 15 stars for the crown.',
}

function Choice({ item, selected, badges, onPick, children }) {
  const locked = !available(item, badges)
  const label = item.name + (item.color ? ' bandana' : '')
  return (
    <button aria-label={label + (locked ? ', locked' : '')} aria-pressed={selected}
      onClick={() => onPick(item, locked)}>
      {children}
      {locked && <span className="clasp"><Icon name="lock" /></span>}
      {selected && <span className="clasp"><Icon name="check" /></span>}
    </button>
  )
}

export default function Wardrobe({ badges, options, change, close }) {
  const [hint, setHint] = useState('')
  const { hat, bandana, classic: pixel } = options
  const color = bandanas.find(item => item.id === bandana)

  function choose(item, locked) {
    setHint(locked ? hints[item.badge] : '')
    if (!locked) change(item.color ? { bandana: item.id, classic: false } : { hat: item.id })
  }

  return (
    <Dialog title="Wardrobe" close={close}>
      <div className="fitting">
        <div className="mirror" aria-hidden="true">
          <div className={'puppy down' + (pixel ? ' classic' : '')}>
            <span className="pose">
              <img src={pixel ? classic.down : puppy.down} alt="" />
              <Headwear hat={hat} />
            </span>
          </div>
        </div>
        <button className="style-toggle" aria-label="Pixel corgi" aria-pressed={pixel}
          onClick={() => { setHint(''); change({ classic: !pixel }) }}>
          <span className="orb"><img src={pixel ? puppy.down : classic.down} alt="" /></span>
          {pixel ? 'Art' : 'Pixel'}
        </button>
      </div>
      <div className="gear">
        <h3>{pixel ? 'Try a bandana' : color.name + ' bandana'}</h3>
        <div className="swatches" role="group" aria-label="Bandana">
          {bandanas.map(item => (
            <Choice key={item.id} item={item} selected={!pixel && item.id === bandana} badges={badges} onPick={choose}>
              <span className="dye" style={{ '--color': item.color }} />
            </Choice>
          ))}
        </div>
        <h3>Headwear</h3>
        <div className="hats" role="group" aria-label="Headwear">
          {hats.map(item => (
            <Choice key={item.id} item={item} selected={item.id === hat} badges={badges} onPick={choose}>
              <span className="hat-icon">
                {item.id === 'none' ? <img src={puppy.down} alt="" /> : <Headwear hat={item.id} />}
              </span>
              {item.id === 'helmet' ? 'Helmet' : item.name}
            </Choice>
          ))}
        </div>
        <p role="status">{hint || (pixel ? 'Pick a color for the illustrated corgi.' : '')}</p>
      </div>
      <button className="action primary" onClick={close}>Done</button>
    </Dialog>
  )
}
