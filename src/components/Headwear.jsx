import Icon from './Icon'
import SpaceHelmet from './SpaceHelmet'

function PixelCrown() {
  return (
    <svg className="icon crown pixel-crown" aria-hidden="true" viewBox="0 0 40 36" shapeRendering="crispEdges">
      <path fill="#381722" d="M0 6H7V9H10V12H13V8H16V2H18V1H22V2H24V8H27V12H30V9H33V6H40V16H38V23H36V27H37V34H3V27H4V23H2V16H0Z" />
      <path fill="#b95118" d="M2 8H6V11H9V14H15V9H18V4H22V9H25V14H31V11H34V8H38V15H36V22H34V28H6V22H4V15H2ZM5 28H35V32H5Z" />
      <path fill="#ffac21" d="M2 8H6V11H9V14H15V9H18V4H22V9H25V14H31V11H34V8H38V14H35V20H33V24H7V21H5V15H2ZM6 28H33V31H6Z" />
      <path fill="#ffe260" d="M2 8H6V11H2ZM18 4H22V9H18ZM34 8H38V11H34ZM5 16H34V19H32V22H7V20H5ZM8 28H31V30H8Z" />
      <path fill="#fff5b4" d="M2 8H5V10H2ZM18 4H21V7H18ZM34 8H37V10H34ZM7 16H15V18H7ZM9 28H16V30H9Z" />
      <path fill="#9b2730" d="M17 14H23V16H25V22H23V24H17V22H15V16H17Z" />
      <path fill="#f12949" d="M18 15H22V17H23V21H21V22H17V17H18Z" />
      <path fill="white" d="M18 16H21V19H18Z" />
    </svg>
  )
}

export default function Headwear({ hat, pixel, portrait }) {
  if (hat === 'helmet') return <SpaceHelmet pixel={pixel} portrait={portrait} />
  if (hat === 'crown') return pixel ? <PixelCrown /> : <Icon name="crown" />
  return null
}
