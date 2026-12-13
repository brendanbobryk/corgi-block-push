import { memo } from 'react'
import './Bandana.css'

// Mix each output channel between the original dark folds and red highlights.
const dyes = {
  blue: [0, .46, 1.27],
  teal: [0, .94, .92],
  pink: [1.23, .18, .68],
  violet: [.65, .18, 1.16],
}

// Fractions of the visible frame, shared by all four footfalls.
// Each fabric rectangle optionally excludes a region around the mouth.
const illustrated = {
  welcome: [.345, .34, .396, .222, .465, .413, .124],
  profile: [.406, .35, .45, .416, .72, .502, .28],
  front: [.29, .46, .48, .35, .43, .536, .145],
  back: [.24, .34, .52, .29],
}

// The pixel sprites have their own fabric folds, all on the same grid as the fur.
// The profile filter is applied before the whole image is mirrored for left.
const classic = {
  welcome: [.35, .37, .53, .22, .537, .45, .13],
  profile: [.41, .47, .47, .31, .753, .563, .16],
  front: [.28, .525, .54, .32, .44, .62, .12],
  back: [.275, .465, .50, .22],
}

export default memo(function Bandana({ color, pixel }) {
  const poses = pixel ? classic : illustrated
  const dye = dyes[color]
  if (!Array.isArray(dye)) return null
  // R − 2G + B separates red cloth from orange fur. Exclude the tongue.
  const channels = dye.flatMap(amount => [amount, 1 - amount, 0, 0, 0])
  const values = [...channels, 4, -8, 4, 0, -.36].join(' ')
  return (
    <svg className="bandana-shader" width="0" height="0" aria-hidden="true">
      <defs>
        {Object.entries(poses).map(([id, [x, y, width, height, lip, chin, mouth]]) => (
          <filter key={id} id={'scarf-' + id} primitiveUnits="objectBoundingBox" colorInterpolationFilters="sRGB">
            <feColorMatrix in="SourceGraphic" x={x} y={y} width={width} height={height}
              values={values} result="fabric" />
            {mouth && <>
              <feFlood x={lip} y={0} width={mouth} height={chin} result="face" />
              <feComposite in="fabric" in2="face" operator="out" />
            </>}
            <feComposite in2="SourceGraphic" operator="atop" />
          </filter>
        ))}
      </defs>
    </svg>
  )
})
