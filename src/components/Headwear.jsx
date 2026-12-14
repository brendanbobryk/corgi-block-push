import portraitCrown from '../art/retro-welcome-crown.svg'
import Icon from './Icon'
import SpaceHelmet from './SpaceHelmet'

function PixelCrown({ portrait }) {
  if (portrait) return <img className="icon crown pixel-crown" src={portraitCrown} alt="" />
  return (
    <svg className="icon crown pixel-crown" aria-hidden="true" viewBox="0 0 48 38" shapeRendering="crispEdges">
      <path fill="#241a28" d="M0 8H2V6H8V8H10V11H12V13H15V11H17V8H19V3H21V1H27V3H29V8H31V11H33V13H36V11H38V8H40V6H46V8H48V15H46V20H44V27H43V30H44V36H37V37H11V36H4V30H5V27H4V20H2V15H0Z" />
      <path fill="#8c3c21" d="M2 9H7V11H9V14H11V16H16V14H19V11H21V6H27V11H29V14H32V16H37V14H39V11H41V9H46V14H44V19H42V25H41V31H42V34H36V35H12V34H6V31H7V25H6V19H4V14H2Z" />
      <path fill="#e8882d" d="M5 12H8V14H10V16H17V14H19V11H22V7H26V11H29V14H31V16H38V14H40V12H43V18H41V24H40V28H8V23H7V18H5Z" />
      <path fill="#ffd054" d="M6 13H8V15H10V17H18V15H20V12H22V9H25V12H27V15H30V17H38V15H40V13H42V18H40V22H39V25H9V22H8V18H6Z" />
      <path fill="#fff3af" d="M10 17H18V19H10ZM21 12H23V15H21ZM30 17H36V19H30ZM9 21H11V24H9Z" />
      <path fill="#ffb533" d="M6 30H42V33H35V34H13V33H6ZM21 4H27V8H21ZM2 9H8V13H2ZM40 9H46V13H40Z" />
      <path fill="#fff8d1" d="M21 4H25V6H21ZM3 8H6V11H3ZM41 8H44V11H41ZM8 30H20V32H8ZM22 30H28V31H22Z" />
      <path fill="#8c3c21" d="M21 14H27V16H29V18H31V24H29V26H27V28H21V26H19V24H17V18H19V16H21ZM11 20H15V24H11ZM33 20H37V24H33Z" />
      <path fill="#84eddf" d="M11 20H14V23H11ZM33 20H36V23H33Z" />
      <path fill="#9b1836" d="M22 16H26V18H28V20H29V23H27V25H25V26H22V24H20V22H19V19H21V17H22Z" />
      <path fill="#f13946" d="M22 16H26V18H28V21H26V23H21V21H19V19H21V17H22Z" />
      <path fill="#ff8892" d="M21 18H25V20H23V22H21Z" />
      <path fill="#fff5de" d="M21 18H24V20H21Z" />
    </svg>
  )
}

export default function Headwear({ hat, pixel, portrait }) {
  if (hat === 'helmet') return <SpaceHelmet pixel={pixel} portrait={portrait} />
  if (hat === 'crown') return pixel ? <PixelCrown portrait={portrait} /> : <Icon name="crown" />
  return null
}
