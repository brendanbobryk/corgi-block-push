import Icon from './Icon'

// Keep the caption inside the button so the whole control is a touch target.
export default function GameTool({ icon, children, onClick, title }) {
  return (
    <button className={'tool ' + icon + '-tool'} onClick={onClick} title={title}>
      <span className="orb"><Icon name={icon} /></span>
      <span className="tool-label">{children}</span>
    </button>
  )
}
