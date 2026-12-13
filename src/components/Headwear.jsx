import Icon from './Icon'
import SpaceHelmet from './SpaceHelmet'

function PixelCrown() {
  return (
    <svg className="icon crown pixel-crown" aria-hidden="true" viewBox="0 0 20 18" shapeRendering="crispEdges">
      <path fill="#351721" d="M0 3h4v2h2v2h1V4h1V1h4v3h1v3h1V5h2V3h4v6h-1v4h-1v4H2v-4H1V9H0Z" />
      <path fill="#ffa91e" d="M1 4h2v2h2v2h3V5h1V2h2v3h1v3h3V6h2V4h2v4h-1v4h-1v4H3v-4H2V8H1Z" />
      <path fill="#ffe761" d="M1 4h2v2H1Zm8-2h2v3H9Zm8 2h2v2h-2ZM3 9h14v3H3Zm1 5h12v1H4Z" />
      <path fill="#b64614" d="M3 12h14v1H3Z" />
      <path fill="#dc263d" d="M9 8h2v1h1v2h-1v1H9v-1H8V9h1Z" />
      <path fill="white" d="M9 9h1v1H9Z" />
    </svg>
  )
}

export default function Headwear({ hat, pixel }) {
  if (hat === 'helmet') return <SpaceHelmet pixel={pixel} />
  if (hat === 'crown') return pixel ? <PixelCrown /> : <Icon name="crown" />
  return null
}
