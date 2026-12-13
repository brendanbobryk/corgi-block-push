import { memo, useId } from 'react'
import './SpaceHelmet.css'

export default memo(function SpaceHelmet({ pixel = false }) {
  const id = useId()
  if (pixel) return (
    <svg className="space-helmet" viewBox="0 0 64 64" preserveAspectRatio="none" aria-hidden="true">
      <g className="pixel-dome" shapeRendering="crispEdges" fill="#15203b">
        <path d="M18 1H46V2H51V4H55V7H58V12H60V18H61V41H59V46H56V50H52V54H47V57H17V54H12V50H8V46H5V41H3V18H4V12H6V7H9V4H13V2H18Z"
          fill="#65dfff" fillOpacity=".12" stroke="#15203b" strokeWidth="2" />
        <path fill="#8bddf3" d="M18 2H46V3H51V5H55V8H57V13H59V19H60V36H58V20H57V14H55V9H52V7H49V5H43V4H21V5H15V7H12V10H9V14H7V20H6V34H4V18H5V12H7V8H10V5H13V3H18Z" />
        <path fill="#fffce7" d="M19 2H37V4H19ZM13 4H19V6H13ZM8 8H11V12H8ZM6 13H8V19H6ZM54 14H56V19H54ZM55 20H57V23H55Z" />
        <path fill="#ccfaff" fillOpacity=".46" d="M16 7H27V8H23V10H18V12H15V15H12V11H14V9H16Z" />
        {[0, 1].map(side => (
          <g key={side} transform={side ? 'translate(64) scale(-1 1)' : undefined}>
            <path d="M2 27H8V29H10V42H8V44H2V42H0V29H2Z" />
            <path fill="#df8227" d="M3 29H7V31H8V41H6V42H3V40H2V30H3Z" />
            <path fill="#ffca39" d="M3 29H6V31H7V38H6V40H2V30H3Z" />
            <path fill="#fff6ae" d="M3 30H5V34H3Z" />
          </g>
        ))}
        <path d="M10 50H17V53H23V55H41V53H47V50H54V57H49V60H42V62H22V60H15V57H10Z" />
        <path fill="#487b9e" d="M12 52H16V55H22V57H42V55H48V52H52V55H48V58H41V60H23V58H16V55H12Z" />
        <path fill="#bef2ff" d="M12 52H16V55H22V57H42V55H48V52H52V54H48V57H41V59H23V57H16V54H12Z" />
        <path fill="#fff" d="M12 52H15V54H12ZM17 55H22V57H17ZM23 57H28V59H23Z" />
        <path d="M28 55H36V63H28Z" />
        <path fill="#ffc335" d="M30 57H34V61H30Z" />
        <path fill="#fff7af" d="M30 57H33V59H30Z" />
      </g>
    </svg>
  )
  const metal = `url(#${id}-metal)`
  return (
    <svg className="space-helmet" viewBox="0 0 120 120" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <radialGradient id={id + '-glass'} cx=".46" cy=".47" r=".54">
          <stop offset=".46" stopColor="#abf9ff" stopOpacity=".03" />
          <stop offset=".77" stopColor="#60e7ff" stopOpacity=".14" />
          <stop offset=".92" stopColor="#81edff" stopOpacity=".38" />
          <stop offset="1" stopColor="#25a4db" stopOpacity=".65" />
        </radialGradient>
        <linearGradient id={id + '-metal'}>
          <stop stopColor="#5a94b0" />
          <stop offset=".23" stopColor="#fff" />
          <stop offset=".54" stopColor="#e7f9ff" />
          <stop offset="1" stopColor="#75a9ba" />
        </linearGradient>
      </defs>
      <g className="dome" stroke="#18415f" strokeLinejoin="round" strokeWidth="2">
        <circle cx="60" cy="56" r="53.5" fill={`url(#${id}-glass)`} strokeWidth="4" />
        <circle cx="60" cy="56" r="53" fill="none" stroke="#c5faff" strokeWidth="2.5" />
        <path d="M13 46A48 48 0 0 1 89 18Q56 9 13 46" fill="#fffdde" fillOpacity=".17" stroke="none" />
        <path d="M26 25Q40 10 58 11Q41 16 32 27C28 31 23 29 26 25Z" fill="#fff" stroke="none" />
        <path d="M104 37q3 8 2 15M83 18l5 4" stroke="#fff" strokeOpacity=".78" strokeLinecap="round" fill="none" strokeWidth="3.5" />
        {['near', 'far'].map(side => (
          <g key={side} className={side + '-pod'} transform={side === 'far' ? 'translate(120) scale(-1 1)' : undefined}>
            <rect x="1" y="51" width="16" height="26" rx="7" fill={metal} />
            <rect x="3" y="56" width="8" height="16" rx="4" fill="#2088b5" />
            <circle cx="7" cy="64" r="3" fill="#ffc738" stroke="none" />
          </g>
        ))}
        <path d="M25 97Q60 111 95 97L94 104Q60 119 26 104Z" fill="#2378a1" />
        <path d="M26 101Q60 116 94 101L92 108Q60 122 28 108Z" fill={metal} />
        <rect x="53" y="106" width="14" height="10" rx="2" fill="#ffa32d" />
        <path d="M55 108h10v3H55Z" fill="#fff493" stroke="none" />
      </g>
    </svg>
  )
})
