import { useLayoutEffect, useRef } from 'react'
import Icon from './Icon'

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
        <h2 id="menu-heading">{title}</h2>
        {close && <button className="orb dismiss" onClick={close} aria-label="Close"><Icon name="close" /></button>}
        {victory ? children : <div className="contents">{children}</div>}
      </section>
      {notice}
    </dialog>
  )
}
