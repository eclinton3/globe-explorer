import { useEffect } from 'react'
import { CloseIcon } from './Icons.jsx'

// Your key lives in frontend/.env.local as VITE_GOOGLE_MAPS_KEY (Vite only exposes variables with that prefix).
const KEY = import.meta.env.VITE_GOOGLE_MAPS_KEY

// How far from the spot (in meters) Google may look for the nearest street-level photo. Google's default is 50.
// If the panel shows a 400 error, try lowering this.
const SEARCH_RADIUS_M = 500

/** Google Street View (Maps Embed API) for a spot. Esc closes when the panel has focus. */
export default function StreetView({ lat, lng, name, onClose }) {
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const src = KEY
    ? `https://www.google.com/maps/embed/v1/streetview?key=${encodeURIComponent(KEY)}&location=${lat},${lng}&radius=${SEARCH_RADIUS_M}`
    : null

  return (
    <section className="card streetview" role="dialog" aria-label="Street level view">
      <div className="card-head">
        <h2>Street level{name ? `: ${name}` : ''}</h2>
        <button type="button" className="icon-btn" aria-label="Close street level view" onClick={onClose}>
          <CloseIcon />
        </button>
      </div>

      <div className="sv-body">
        {src ? (
          <iframe className="sv-frame" title="Google Street View" src={src}
            loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
        ) : (
          <div className="sv-msg">
            <p>Street view needs a Google Maps key.</p>
            <p className="sv-detail">
              Put <code>VITE_GOOGLE_MAPS_KEY=your-key</code> in <code>frontend/.env.local</code>, then restart <code>npm run dev</code>.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
