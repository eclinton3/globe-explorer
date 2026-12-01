import { StreetIcon } from './Icons.jsx'

/**
 * The main action: drop into street view. `target` says where it will land:
 * 'center' (the middle of the map) or 'pin' (the spot you've pinned or are editing).
 */
export default function StreetLevelButton({ onClick, target, zoomedOut }) {
  const note = target === 'pin'
    ? 'at your pinned spot'
    : zoomedOut
      ? 'Zoom in on a place first for the best view'
      : 'at the center of the map'

  return (
    <div className="hero">
      <button type="button" className="street-btn" onClick={onClick}>
        <span className="ico"><StreetIcon /></span>
        Street level
      </button>
      <p className="hero-note">{note}</p>
    </div>
  )
}
