import { useEffect, useRef, useState } from 'react'
import usePhotos from '../hooks/usePhotos.js'
import { CloseIcon } from './Icons.jsx'
import PhotoViewer from './PhotoViewer.jsx'

/**
 * Thumbnail grid: add (click or drag-drop), view full size, delete.
 * Pass `placeId` for a saved place, or `drafts` + `onDraftsChange` for a new one (see usePhotos).
 */
export default function PhotoGallery({ placeId, drafts = [], onDraftsChange }) {
  const { photos, max, busy, error, addFiles, remove } = usePhotos(placeId, drafts, onDraftsChange)
  const inputRef = useRef()
  const [dragging, setDragging] = useState(false)
  const [viewing, setViewing] = useState(null) // index of the open photo, or null

  useEffect(() => setViewing(null), [placeId]) // a different place: close any open photo

  const removePhoto = id => { setViewing(null); remove(id) }

  return (
    <div className={`gallery ${dragging ? 'drag' : ''}`}
      onDragOver={e => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={e => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files) }}>
      <div className="gallery-head">
        <span>Photos</span>
        <span className="muted">{photos.length} / {max}</span>
      </div>

      <div className="thumbs">
        {photos.map((p, i) => (
          <div className="thumb" key={p.id}>
            <button type="button" className="thumb-open" aria-label={`View photo ${i + 1}`} onClick={() => setViewing(i)}>
              <img src={p.url} alt="" loading="lazy" />
            </button>
            <button type="button" className="thumb-del" aria-label={`Delete photo ${i + 1}`} onClick={() => removePhoto(p.id)}>
              <CloseIcon />
            </button>
          </div>
        ))}
        {photos.length < max && (
          <button type="button" className="thumb add" disabled={busy} onClick={() => inputRef.current.click()}>
            {busy ? 'Working…' : '+ Add'}
          </button>
        )}
      </div>

      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden
        onChange={e => { addFiles(e.target.files); e.target.value = '' }} />
      {error && <p className="g-error" role="alert">{error}</p>}
      {viewing !== null && photos[viewing] && (
        <PhotoViewer photos={photos} index={viewing} onIndex={setViewing} onClose={() => setViewing(null)} />
      )}
    </div>
  )
}
