import { memo, useId } from 'react'
import './SpaceHelmet.css'

export default memo(function SpaceHelmet({ pixel = false }) {
  const id = useId()
  if (pixel) return (
    <svg className="space-helmet" viewBox="0 0 120 120" preserveAspectRatio="none" aria-hidden="true">
      <g className="pixel-dome" shapeRendering="crispEdges" stroke="#10182e" strokeWidth="4">
        <path d="M21 4H99V10H107V18H112V94H102V103H90V111H30V103H18V94H8V18H13V10H21Z"
          fill="#67e1ff" fillOpacity=".14" />
        <path d="M22 10H98M14 16H22M14 22V46M106 34V56" fill="none" stroke="#ceffff" />
        <path d="M2 50H16V76H2ZM104 50H118V76H104Z" fill="#ffcb34" />
        <path d="M20 96H35V103H85V96H100V110H85V116H35V110H20Z" fill="#acdef8" />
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
