import { useMemo } from 'react'
import { CloseIcon, PencilIcon } from './Icons.jsx'
import { SORT_OPTIONS, sortPlaces } from '../lib/sortPlaces.js'

const fmtDate = d =>
  d ? new Date(d + 'T00:00:00').toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : ''

/** Slide-in list of everywhere you've been. Click a row to fly there; pencil edits, x deletes. */
export default function PlacesList({ places, sort, onSortChange, editingId, onFly, onEdit, onDelete, onClose }) {
  const sorted = useMemo(() => sortPlaces(places, sort), [places, sort])

  return (
    <section className="card list">
      <div className="card-head">
        <h2>Places visited</h2>
        <button className="icon-btn" aria-label="Close list" onClick={onClose}><CloseIcon /></button>
      </div>
      {places.length === 0 && <p className="muted">Nothing here yet. Click the globe to drop your first pin.</p>}
      {places.length > 1 && (
        <select className="sort" aria-label="Sort places" value={sort} onChange={e => onSortChange(e.target.value)}>
          {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      )}
      <ul>
        {sorted.map(p => (
          <li key={p.id} className={p.id === editingId ? 'editing' : ''}>
            <button className="place-btn" onClick={() => onFly(p.lat, p.lng)}>
              <span className="pname">{p.name}</span>
              <span className="pdate">{fmtDate(p.visitedOn)}</span>
            </button>
            <button className="icon-btn" aria-label={`Edit ${p.name}`} onClick={() => onEdit(p)}>
              <PencilIcon />
            </button>
            <button className="icon-btn" aria-label={`Delete ${p.name}`} onClick={() => onDelete(p.id)}>
              <CloseIcon />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
