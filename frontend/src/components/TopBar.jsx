import SearchBox from './SearchBox.jsx'
import { EyeIcon, EyeOffIcon } from './Icons.jsx'

/** Brand, search, and the Focus and Places toggles. */
export default function TopBar({ placesCount, showPlaces, onTogglePlaces, onSelectPlace, focusMode, onToggleFocus }) {
  return (
    <header className="topbar">
      <div className="brand"><span className="brand-mark" /><span className="brand-text">Globe Explorer</span></div>

      <SearchBox onSelect={onSelectPlace} />

      <div className="topbar-actions">
        <button className={`chip ${focusMode ? 'on' : ''}`} aria-pressed={focusMode} onClick={onToggleFocus}
          title="Hide map labels so your places stand out">
          {focusMode ? <EyeOffIcon /> : <EyeIcon />} Focus
        </button>
        <button className={`chip ${showPlaces ? 'on' : ''}`} aria-expanded={showPlaces} onClick={onTogglePlaces}>
          Places <span className="count">{placesCount}</span>
        </button>
      </div>
    </header>
  )
}
