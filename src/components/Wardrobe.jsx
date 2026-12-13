import { useEffect, useState } from 'react'
import { ages, available, bandanas, coats, genders, hats } from '../game/wardrobe.js'
import { emoteDurations } from '../game/emotes.js'
import Dialog from './Dialog'
import Corgi from './Corgi'
import Headwear from './Headwear'
import Icon from './Icon'
import './Wardrobe.css'

const traits = { gender: genders, age: ages, coat: coats }
const barkCue = { cue: 'bark' }
const emotes = {
  tilt: 'Head tilt', twitch: 'Tail twitch', scratch: 'Ear scratch',
  yawn: 'Yawn', stretch: 'Stretch', sleep: 'Sleep',
}

const hints = {
  home: 'Finish a level or daily puzzle for pink.',
  snack: 'Collect 10 treats for violet.',
  data: 'A secret achievement unlocks the space helmet.',
  royal: 'Earn all 15 stars for the crown.',
}

function Portrait({ look, preview }) {
  const barking = preview?.id === 'bark'
  return (
    <span className={'puppy down' + (look.classic ? ' classic' : '')} aria-hidden="true">
      <Corgi key={preview?.key} look={look} emote={barking ? undefined : preview?.id}
        round={barking ? barkCue : undefined} />
    </span>
  )
}

function MyCorgi({ options, select, preview, play }) {
  return (
    <div className="traits">
      {Object.entries(traits).map(([slot, choices]) =>
        <div key={slot} className="trait" role="group" aria-label={slot}>
          <span>{slot}</span>
          {choices.map(({ id, name }) =>
            <button key={id} aria-label={name} aria-pressed={options[slot] === id} onClick={() => select(slot, id)}>
              {slot === 'coat' && <span className={'fur ' + id} />}
              {id === 'orange' ? 'Orange' : name}
            </button>)}
        </div>)}
      <h3>Emotes</h3>
      <div className="emotes" role="group" aria-label="Emotes">
        {Object.entries(emotes).map(([id, name]) =>
          <button key={id} aria-pressed={preview?.id === id} onClick={() => play(id)}>{name}</button>)}
      </div>
    </div>
  )
}

function bandanaLabel(item) {
  return item.id === 'none' ? 'No bandana' : item.name + ' bandana'
}

function Choice({ item, slot, selected, badges, onPick, children }) {
  const locked = !available(item, badges)
  const label = slot === 'bandana' ? bandanaLabel(item) : item.name
  return (
    <button aria-label={label + (locked ? ', locked' : '')} aria-pressed={selected}
      onClick={() => onPick(slot, item, locked)}>
      {children}
      {locked && <span className="clasp"><Icon name="lock" /></span>}
      {selected && <span className="clasp"><Icon name="check" /></span>}
    </button>
  )
}

function Outfits({ badges, options, change }) {
  const [hint, setHint] = useState('')
  const { hat, bandana, classic: pixel } = options
  const scarf = bandanas.find(item => item.id === bandana)

  function choose(slot, item, locked) {
    setHint(locked ? hints[item.badge] : '')
    if (!locked) change({ [slot]: item.id })
  }

  return (
    <div className="gear">
      <h3>{bandanaLabel(scarf)}</h3>
      <div className="swatches" role="group" aria-label="Bandana">
        {bandanas.map(item => (
          <Choice key={item.id} item={item} slot="bandana" selected={item.id === bandana} badges={badges} onPick={choose}>
            <span className="dye" style={{ '--color': item.color }}>{!item.color && item.name}</span>
          </Choice>
        ))}
      </div>
      <h3>Headwear</h3>
      <div className="hats" role="group" aria-label="Headwear">
        {hats.map(item => (
          <Choice key={item.id} item={item} slot="hat" selected={item.id === hat} badges={badges} onPick={choose}>
            <span className="hat-icon">
              {item.id === 'none'
                ? <Portrait look={{ ...options, hat: 'none' }} />
                : <Headwear hat={item.id} pixel={pixel} />}
            </span>
            {item.name}
          </Choice>
        ))}
      </div>
      <p role="status">{hint}</p>
    </div>
  )
}

export default function Wardrobe({ badges, options, change, close, bark }) {
  const [outfits, setOutfits] = useState(false)
  const [preview, setPreview] = useState(null)
  const { classic: pixel, effects } = options

  // A new key restarts the same emote on a second tap. These previews never count as idle time.
  function play(id) {
    if (id === 'bark' && effects) bark()
    setPreview(previous => ({ id, key: (previous?.key ?? 0) + 1 }))
  }

  useEffect(() => {
    if (!preview) return
    const duration = preview.id === 'bark' ? 800 : emoteDurations[preview.id]
    const timeout = setTimeout(() => setPreview(null), duration)
    return () => clearTimeout(timeout)
  }, [preview])

  function select(slot, id) {
    change({ [slot]: id })
    if (slot === 'gender' || slot === 'age') play('bark')
    else setPreview(null)
  }

  return (
    <Dialog title="Wardrobe" close={close}>
      <div className="choices wardrobe-sections" role="group" aria-label="Wardrobe sections">
        <button className={outfits ? 'action primary' : 'action'} aria-pressed={!outfits}
          onClick={() => setOutfits(false)}><Icon name="paw" />My Corgi</button>
        <button className={outfits ? 'action' : 'action primary'} aria-pressed={outfits}
          onClick={() => { setPreview(null); setOutfits(true) }}><Icon name="wardrobe" />Outfits</button>
      </div>
      <div className="fitting">
        <button disabled={!effects} onClick={() => play('bark')}>
          <span className="orb"><Icon name="effects" /></span>
          {effects ? 'Bark' : 'Muted'}
        </button>
        <div className="mirror"><Portrait look={options} preview={preview} /></div>
        <button className="style-toggle" aria-label="Pixel corgi" aria-pressed={pixel}
          onClick={() => select('classic', !pixel)}>
          <span className="orb">
            <Portrait look={{ ...options, classic: !pixel, hat: 'none', bandana: 'none' }} />
          </span>
          {pixel ? 'Art' : 'Pixel'}
        </button>
      </div>
      {outfits
        ? <Outfits badges={badges} options={options} change={change} />
        : <MyCorgi options={options} select={select} preview={preview} play={play} />}
      <button className="action primary" onClick={close}>Done</button>
    </Dialog>
  )
}
