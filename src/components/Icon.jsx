const artwork = {
  wardrobe: <g stroke="currentColor" strokeWidth="3" strokeLinejoin="round">
    <path d="M13 5 3 11l4 9 5-2v16h16V18l5 2 4-9-10-6a7 7 0 0 1-14 0Z" fill="none" />
    <path d="M16 19q4-6 8 0l-4 5Z" strokeWidth="1.5" />
  </g>,
  lock: <>
    <path d="M11 18v-6a9 9 0 0 1 18 0v6" stroke="currentColor" strokeWidth="5" fill="none" />
    <path d="M5 18q0-3 3-3h24q3 0 3 3v16q0 3-3 3H8q-3 0-3-3Zm12 8a4 4 0 1 1 6 0l1 6h-8Z" fillRule="evenodd" />
  </>,
  sun: <>
    <circle cx="20" cy="20" r="10" />
    {Array.from({ length: 8 }, (_, i) =>
      <path key={i} transform={'rotate(' + i * 45 + ' 20 20)'} d="M18 5q2-7 4 0l.5 2h-5Z" />)}
  </>,
  music: <path d="M14 9 35 4v24a7 6 0 1 1-4-5.4V13l-13 3v15a7 6 0 1 1-4-5.4Z" />,
  effects: <>
    <path d="M3 14h7L21 5v30l-11-9H3Z" />
    <path d="M27 13q7 7 0 14M32 8q12 12 0 24" stroke="currentColor" strokeWidth="3" strokeLinecap="round" fill="none" />
  </>,
  motion: <path d="M24 1Q26 17 39 19 26 21 24 37 22 21 9 19 22 17 24 1M8 21Q9 29 16 30 9 31 8 39 7 31 0 30 7 29 8 21M8 1Q9 7 15 8 9 9 8 15 7 9 1 8 7 7 8 1" />,
  crown: <>
    <path d="M4 9 13 17 20 4 27 17 36 9 32 33Q20 30 8 33Z" stroke="#8f3b03" strokeLinejoin="round" strokeWidth="3" fill="#ffb419" />
    <path d="M8 15 14 20 20 10 26 20 32 15 31 24 9 24Z" fill="#fff069"/>
    <path d="m20 13 4 6-4 5-4-5Z" fill="#ee351a" />
    <path d="M9 29Q20 26 31 29" stroke="#fff387" strokeWidth="3" fill="none" />
    {[[4,9],[20,4],[36,9]].map(([cx,cy]) => <circle key={cx} r="3" cx={cx} cy={cy} stroke="#a44c0b" fill="#fff396" />)}
  </>,
  home: <path d="M2 18 18 4q2-2 4 0l16 14-3 4-3-2v13q0 3-3 3h-5V24h-8v12h-5q-3 0-3-3V20l-3 2Z" />,
  play: <path d="M9 6c0-3 2-4 5-2l21 13q4 3 0 6L14 36c-3 2-5 1-5-2Z" />,
  book: <path d="M20 10Q12 4 3 7v25q9-3 17 3 8-6 17-3V7q-9-3-17 3v25M9 14l5 1m12 0 5-1M9 21l5 1m12 0 5-1" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />,
  calendar: <g stroke="currentColor" strokeWidth="2.9" fill="none" strokeLinecap="round">
    <rect x="4" y="7" width="32" height="29" rx="4" />
    <path d="M12 3v8M28 3v8M4 16h32m-22 9 4 4 8-8" strokeLinejoin="round" />
  </g>,
  levels: <g>
    {[4, 22].flatMap(x => [4, 22].map(y =>
      <rect key={x + '-' + y} x={x} y={y} width="14" height="14" rx="3" />))}
  </g>,
  settings: <g>
    <path fillRule="evenodd" d="M20 5a15 15 0 1 0 .01 0ZM20 13a7 7 0 1 0 .01 0Z" />
    {Array.from({ length: 8 }, (_, i) =>
      <rect key={i} transform={'rotate(' + i * 45 + ' 20 20)'} x="16" y="1" width="8" height="8" rx="1.5"/>)}
  </g>,
  restart: <path d="M5 3 10 8A16 16 0 1 1 5 27l5-2a11 11 0 1 0 4-13l5 5H5Z" />,
  hint: <path d="M15 27c0-6-6-6-6-14a11 11 0 0 1 22 0c0 8-6 8-6 14Zm0 5h10m-8 5h6M20 27v-9m-4-4 4 4 4-4" stroke="currentColor" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />,
  trophy: <path d="M10 5h20v5c0 17-20 17-20 0ZM10 8H4q0 12 10 12M30 8h6q0 12-10 12M20 24v6l-9 5h18l-9-5" stroke="currentColor" strokeWidth="2.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />,
  paw: <>
    <ellipse cx="6" cy="17" rx="4.6" ry="6.4" transform="rotate(-24 6 17)"/>
    <ellipse cx="14.8" cy="9.5" rx="4.6" ry="6.6" transform="rotate(-10 15 10)"/>
    <ellipse cx="25.2" cy="9.5" rx="4.6" ry="6.6" transform="rotate(10 25 10)"/>
    <ellipse cx="34" cy="17" rx="4.6" ry="6.4" transform="rotate(24 34 17)"/>
    <path d="M20 18c-7 0-16 12-12 17 3 4 8 0 12 0s9 4 12 0c4-5-5-17-12-17"/>
  </>,
  close: <path d="m10 10 20 20m0-20L10 30" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>,
  check: <path d="m6 21 9 9L34 10" stroke="currentColor" fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>,
  arrow: <path d="M18 5q1.9-2 4 0l15 14q1 2-1 2H26v13q0 2-2 2h-8q-2 0-2-2V21H4q-2 0-1-2Z"/>,
  heart: <path fill="#ff4664" stroke="white" strokeWidth="2" d="M20 36Q-3 19 4 9q7-10 16 0 9-10 16 0 7 10-16 27Z"/>,
}

export default function Icon({ name }) {
  return <svg className={'icon ' + name} viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">{artwork[name]}</svg>
}
