import { CloseIcon } from './Icons.jsx'
import PhotoGallery from './PhotoGallery.jsx'

/**
 * Card for adding or editing a place. `coords` is the spot ({ lat, lng });
 * `onChange(field, value)` updates one form field. The photo gallery is always shown: for a saved place
 * (`placeId`) it talks to the server; for a new place it holds photos in `drafts` until the place is saved.
 */
export default function PlaceForm({ title, submitLabel, coords, placeId, drafts, onDraftsChange, onStreetView, saving, looking, form, onChange, onSubmit, onClose }) {
  return (
    <form onSubmit={onSubmit} className="card new">
      <div className="card-head">
        <h2>{title}</h2>
        <button type="button" className="icon-btn" aria-label="Cancel" onClick={onClose}><CloseIcon /></button>
      </div>
      <div className="coords-row">
        <p className="muted coords">
          {looking ? 'Finding the place name…' : `${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}`}
        </p>
        <button type="button" className="link-btn" onClick={() => onStreetView(coords.lat, coords.lng, form.name)}>
          Street level
        </button>
      </div>
      <label>Name
        <input required autoFocus value={form.name} onChange={e => onChange('name', e.target.value)} />
      </label>
      <label>Date visited
        <input type="date" value={form.visitedOn} onChange={e => onChange('visitedOn', e.target.value)} />
      </label>
      <label>Notes
        <textarea rows="3" value={form.notes} onChange={e => onChange('notes', e.target.value)} />
      </label>
      <PhotoGallery placeId={placeId} drafts={drafts} onDraftsChange={onDraftsChange} />
      <button type="submit" className="btn primary" disabled={saving}>{saving ? 'Saving…' : submitLabel}</button>
    </form>
  )
}
