const artwork = {
  crown: <>
    <path d="M4 9 13 17 20 4 27 17 36 9 32 33Q20 30 8 33Z" stroke="#8f3b03" strokeLinejoin="round" strokeWidth="3" fill="#ffb419" />
    <path d="M8 15 14 20 20 10 26 20 32 15 31 24 9 24Z" fill="#fff069"/>
    <path d="m20 13 4 6-4 5-4-5Z" fill="#ee351a" />
    <path d="M9 29Q20 26 31 29" stroke="#fff387" strokeWidth="3" fill="none" />
    {[[4,9],[20,4],[36,9]].map(([cx,cy]) => <circle key={cx} r="3" cx={cx} cy={cy} stroke="#a44c0b" fill="#fff396" />)}
  </>,
  levels: <>{[5, 22].flatMap(x => [5, 22].map(y =>
    <rect key={x + '-' + y} x={x} y={y} width="13" height="13" rx="3.4" />))}</>,
  settings: <path fillRule="evenodd" d="M16 2h8l1 5 3 1.2 4.2-2.6 5.2 5.6-2.5 4.1L36 18l4 1v6l-5 1-1.4 3 2.4 4-5.6 5-4-2.7-2.4.9-1 4h-7l-.9-5-3-1-4.4 2-5-5.7 2.4-4L4 24l-4-1v-7l5-1 1-2.7-2.4-4 5.6-5 4 2.6 2-.8z M20 12a8 8 0 1 0 0 16 8 8 0 1 0 0-16" transform="translate(2 1) scale(.9)" />,
  undo: <path d="M3 16 16 5q2-1 2 2v6c15 0 20 8 18 20q-.5 3-2.5.4C30 25 27 22 18 22v6q0 3-2 2L3 19q-2-1.5 0-3"/>,
  restart: <path d="M11.6 7A16 16 0 1 1 4 23a3.3 3.3 0 1 1 6.5-.9A9.6 9.6 0 1 0 16 11.3l3 4q1.6 2.2-1 2.3L5 18q-2 0-1.8-2.1L5.5 3.6Q6 1 8 3Z"/>,
  hint: <>
    <path d="M12 24a12 12 0 1 1 16 0q-2 2-2 5H14q0-3-2-5" fill="#fff584"/>
    <path d="M13 15q1-5 6-6" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round"/>
    <path d="M14 31h12v3q0 2-3 2l-1 2h-4l-1-2q-3 0-3-2Z"/>
  </>,
  trophy: <>
    <path d="M10 6H3q0 13 10 14M30 6h7q0 13-10 14" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round"/>
    <path d="M9 3h22q0 20-8 21v6l7 2v5H10v-5l7-2v-6Q9 23 9 3"/>
    <path d="M20 7l2 4 5 .7-3.5 3.5 1 4.6-4.5-2.3-4.3 2.3.8-4.6-3.5-3.5 5-.7" fill="#fff7a1"/>
  </>,
  paw: <>
    <ellipse cx="6" cy="17" rx="4.6" ry="6.4" transform="rotate(-24 6 17)"/>
    <ellipse cx="14.8" cy="9.5" rx="4.6" ry="6.6" transform="rotate(-10 15 10)"/>
    <ellipse cx="25.2" cy="9.5" rx="4.6" ry="6.6" transform="rotate(10 25 10)"/>
    <ellipse cx="34" cy="17" rx="4.6" ry="6.4" transform="rotate(24 34 17)"/>
    <path d="M20 18c-7 0-16 12-12 17 3 4 8 0 12 0s9 4 12 0c4-5-5-17-12-17"/>
  </>,
  close: <path d="m10 10 20 20m0-20L10 30" stroke="currentColor" strokeWidth="7" strokeLinecap="round"/>,
  check: <path d="m6 21 9 9L34 10" stroke="currentColor" fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>,
  arrow: <path d="M18 5q1.9-2 4 0l15 14q1 2-1 2H26v13q0 2-2 2h-8q-2 0-2-2V21H4q-2 0-1-2Z"/>,
  heart: <path fill="#ff4664" stroke="white" strokeWidth="2" d="M20 36Q-3 19 4 9q7-10 16 0 9-10 16 0 7 10-16 27Z"/>,
}

export default function Icon({ name }) {
  return <svg className={'icon ' + name} viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">{artwork[name]}</svg>
}
