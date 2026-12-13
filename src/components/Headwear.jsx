import Icon from './Icon'
import SpaceHelmet from './SpaceHelmet'

export default function Headwear({ hat }) {
  if (hat === 'helmet') return <SpaceHelmet />
  if (hat === 'crown') return <Icon name="crown" />
  return null
}
