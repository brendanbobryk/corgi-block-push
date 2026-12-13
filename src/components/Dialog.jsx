import { useLayoutEffect, useRef } from 'react'
import Icon from './Icon'

// Each baseline follows the painted curve of its own sign. The viewport
// scales with the height of the board's top edge, even in landscape.
function SignTitle({ title, victory }) {
  const size = victory ? 80 : title.length > 12 ? 75 : 84
  // Center the main letterforms on the arc, leaving room below for descenders.
  const offset = victory || /[gjpqy]/.test(title) ? 0 : 5
  return (
    <h2 id="menu-heading">
      <span className="sr-only">{title}</span>
      <svg viewBox={victory ? '0 0 990 350' : '0 0 1000 245'} aria-hidden="true">
        <defs><path id="sign-arc" d={victory ? 'M215 292 Q495 222 775 292' : 'M115 138 Q500 84 885 138'} /></defs>
        <text dy={offset} fontSize={size} fill="currentColor" textAnchor="middle">
          <textPath href="#sign-arc" startOffset="50%">{title}</textPath>
        </text>
      </svg>
    </h2>
  )
}

export default function Dialog({ title, close, children, victory = false, notice }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    dialog.focus({ preventScroll: true })
    return () => dialog.close()
  }, [])

  return (
    <dialog className={victory ? 'popup victory' : 'popup'} aria-labelledby="menu-heading" ref={ref}
      onCancel={event => { event.preventDefault(); close?.() }}
      onClick={event => { if (event.target === event.currentTarget) close?.() }}>
      <section className={victory ? 'homecoming' : 'sheet'}>
        <SignTitle title={title} victory={victory} />
        {close && <button className="orb dismiss" onClick={close} aria-label="Close"><Icon name="close" /></button>}
        {victory ? children : <div className="contents">{children}</div>}
      </section>
      {notice}
    </dialog>
  )
}
