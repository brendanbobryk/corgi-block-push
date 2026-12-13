import * as art from '../art'
import { bandanas, hats } from '../game/wardrobe.js'
import Dialog from './Dialog'
import Icon from './Icon'
import SpaceHelmet from './SpaceHelmet'
import './Badges.css'

const pictures = {
  adoption: art.defaultDog.down, home: art.house, yuck: art.poop,
  snack: art.bone, friend: art.star, bork: art.defaultDog.right,
}
const symbols = { potty: 'paw', cuddle: 'heart', habit: 'sun', dedicated: 'calendar', royal: 'crown' }

function Prize({ id }) {
  if (id === 'nap' || id === 'loaf') return <span className={'medal-rest ' + id} />
  if (pictures[id]) return <img src={pictures[id]} alt="" />
  if (id === 'data') return <SpaceHelmet />
  return <Icon name={symbols[id]} />
}

function Medal({ badge }) {
  const secret = badge.hidden && !badge.earned
  return (
    <span aria-hidden="true" className={'medal ' + (badge.earned ? 'earned' : secret ? 'mystery' : 'locked')}>
      {secret ? '?' : <Prize id={badge.id} />}
      {!secret && <i><Icon name={badge.earned ? 'check' : 'lock'} /></i>}
    </span>
  )
}

function reward(id) {
  const scarf = bandanas.find(item => item.badge === id)
  return scarf ? scarf.name + ' bandana' : hats.find(item => item.badge === id)?.name
}

export function BadgeNotice({ badge }) {
  if (!badge) return null
  const item = reward(badge.id)
  return (
    <div className="badge-notice" key={badge.id} role="status">
      <Medal badge={badge} />
      <span><small>{item ? item + ' unlocked!' : 'Achievement earned!'}</small>{badge.name}</span>
    </div>
  )
}

export default function Badges({ badges, close }) {
  const count = badges.filter(item => item.earned).length
  return (
    <Dialog title="Achievements" close={close}>
      <div className="badge-total">
        <Icon name="trophy" />
        <span>{count} / {badges.length} earned</span>
        <span className="badge-track" aria-hidden="true">{count > 0 && <i style={{ width: count / badges.length * 100 + '%' }} />}</span>
      </div>
      <ol className="badge-list" aria-label="Achievements" tabIndex={0}>
        {badges.map(badge => {
          const { id, name, hidden, earned, description, current, target } = badge
          const secret = hidden && !earned
          const item = !secret && reward(id)
          return (
            <li key={id}>
              <Medal badge={badge} />
              <div>
                <strong>{secret ? 'Secret achievement' : name}</strong>
                {!secret && <span>{description}</span>}
                {item && <small>{earned ? 'Unlocked' : 'Reward'} · {item}</small>}
                <span className="sr-only">{earned ? 'Earned' : 'Locked'}</span>
              </div>
              {!secret && !earned && target > 1 && <b>{current}/{target}</b>}
            </li>
          )
        })}
      </ol>
    </Dialog>
  )
}
