import { memo, useId } from 'react'
import portraitHelmet from '../art/retro-welcome-helmet.svg'
import './SpaceHelmet.css'

export default memo(function SpaceHelmet({ pixel = false, portrait = false }) {
  const id = useId()
  if (pixel && portrait) return <img className="space-helmet pixel-dome" src={portraitHelmet} alt="" />
  if (pixel) return (
    <svg className="space-helmet" viewBox="0 0 96 96" preserveAspectRatio="none" aria-hidden="true">
      <g className="pixel-dome" shapeRendering="crispEdges" fill="#251c29">
        <path fill="#78dcff" fillOpacity=".09" stroke="#251c29" strokeWidth="2"
          d="M33 1H63V2H71V4H77V7H81V10H84V15H87V20H89V27H91V38H92V56H90V64H87V70H83V75H78V79H72V83H65V86H31V83H24V79H18V75H13V70H9V64H6V56H4V38H5V27H7V20H9V15H12V10H15V7H19V4H25V2H33Z" />
        <path fill="#7ec6e3" d="M33 2H63V3H71V5H77V8H81V11H84V16H86V20H88V27H90V38H91V55H89V40H88V29H86V22H84V17H82V12H79V10H75V7H69V5H61V4H35V5H27V7H21V10H17V13H14V17H12V22H10V29H8V40H7V55H5V38H6V27H8V20H10V15H13V11H16V8H20V5H25V3H33Z" />
        <path fill="#fff7df" d="M33 2H55V4H33ZM25 3H33V5H25ZM20 5H25V7H20ZM16 8H20V10H16ZM13 11H16V14H13ZM10 15H13V20H10ZM8 21H10V26H8Z" />
        <path fill="#dffaff" fillOpacity=".43" d="M31 7H47V8H40V9H35V10H31V12H27V14H24V16H21V17H19V14H21V12H23V10H27V9H31Z" />
        <path fill="#edffff" d="M24 10H29V12H24ZM21 12H24V14H21ZM81 18H83V22H81ZM83 22H85V27H83ZM85 29H87V32H85Z" />
        {[0, 1].map(side => (
          <g key={side} transform={side ? 'translate(96) scale(-1 1)' : undefined}>
            <path fill="#699bb6" d="M6 55H8V61H10V66H12V70H15V73H19V76H17V75H13V71H10V68H8V64H6Z" />
            <path d="M5 40H11V42H13V46H14V59H13V63H11V65H5V63H2V60H0V45H2V42H5Z" />
            <path fill="#844228" d="M5 42H10V44H11V48H12V58H11V61H9V63H5V61H3V58H2V46H4V44H5Z" />
            <path fill="#e48a30" d="M5 43H9V45H10V58H9V60H7V61H5V59H3V47H4V45H5Z" />
            <path fill="#ffd665" d="M5 44H8V46H9V54H8V57H5V55H3V48H4V46H5Z" />
            <path fill="#fff6c6" d="M5 46H7V49H6V52H4V48H5Z" />
          </g>
        ))}
        <path d="M15 73H20V76H24V79H29V81H35V83H41V84H55V83H61V81H67V79H72V76H76V73H81V82H77V85H72V87H67V89H61V91H54V92H42V91H35V89H29V87H24V85H19V82H15Z" />
        <path fill="#456383" d="M17 75H19V78H24V81H29V83H35V85H41V86H55V85H61V83H67V81H72V78H77V75H79V81H75V83H70V86H65V87H60V89H54V90H42V89H36V87H31V86H26V83H21V81H17Z" />
        <path fill="#8ab5cc" d="M17 75H19V78H24V81H29V83H35V85H41V86H55V85H61V83H67V81H72V78H77V75H79V79H75V81H71V83H66V85H60V87H54V88H42V87H36V85H30V84H25V82H21V80H17Z" />
        <path fill="#fff0d6" d="M17 75H19V78H17ZM21 78H24V80H21ZM25 81H29V82H25ZM30 83H35V84H30ZM36 85H41V86H36ZM62 83H66V84H62Z" />
        <path d="M44 85H52V93H44Z" />
        <path fill="#cf6a2c" d="M46 86H50V91H46Z" />
        <path fill="#ffdf78" d="M46 86H50V89H46Z" />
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
