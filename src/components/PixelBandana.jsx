import { bandanas } from '../game/wardrobe.js'
import './PixelBandana.css'

// Grid units follow the original pixel art. The side views share a folded bib.
const front = {
  box: '0 0 27 32',
  cloth: 'M4 20h2v1h3v1h9v-1h3v-1h2v3h-2v1h-2v1h-2v1h-2v2h-3v-2h-2v-1H8v-1H6v-1H4Z',
  folds: 'M5 22h2v1h3v1h5v1h-5v-1H7v-1H5ZM13 27h2v-2h2v-1h2v-1h2v-1h2v1h-2v1h-2v1h-2v1h-2v2h-2Z',
  shine: 'M7 21h2v1H7ZM9 22h6v1H9ZM18 21h2v1h-2Z',
  knot: 'translate(21 20)',
}
const back = {
  box: '0 0 26 32',
  cloth: 'M5 16h3v1h10v-1h3v3h-3v1H8v-1H5Z',
  folds: 'M5 18h3v1h10v-1h3v1h-3v1H8v-1H5Z',
  shine: 'M8 17h6v1H8Z',
  knot: 'translate(5 16) scale(-1 1)',
}
const side = {
  box: '0 0 32 31',
  cloth: 'M5 22h4v-1h4v-1h3v-1h2v-2h2v4h-2v2h-3v1h-3v1h-2v1H7v-2H5Z',
  folds: 'M7 25h3v-1h2v-1h3v-1h3v-2h2v1h-2v2h-3v1h-3v1h-2v1H7ZM6 23h4v1H6Z',
  shine: 'M9 21h4v1H9ZM13 20h3v1h-3Z',
  knot: 'translate(18 18)',
}

const tiedEnds = 'M0 0h2v1h2v1h1v2H3V3H2v2H1v1H0V3h-1V1h1Z'
const poses = { up: back, down: front, left: side, right: side }

export default function PixelBandana({ direction, color }) {
  const { box, cloth, folds, shine, knot } = poses[direction]
  const dye = bandanas.find(item => item.id === color).color
  return (
    <svg className="pixel-bandana" aria-hidden="true" viewBox={box} fill={dye} shapeRendering="crispEdges">
      <g transform={direction === 'right' ? 'translate(32 0) scale(-1 1)' : undefined}>
        <path transform={knot} d={tiedEnds} stroke="#211623" strokeWidth="2" />
        <path d={cloth} stroke="#211623" strokeWidth="2" paintOrder="stroke fill" />
        <path d={folds} fill="black" opacity=".32" />
        <path d={shine} fill="white" opacity=".42" />
        <g transform={knot}>
          <path d={tiedEnds} />
          <path d="M0 2h2v1H0ZM2 1h1v1H2ZM3 3h2v1H3ZM0 5h1v1H0Z" fill="black" opacity=".35" />
          <path d="M0 0h1v1H0Z" fill="white" opacity=".55" />
        </g>
      </g>
    </svg>
  )
}
