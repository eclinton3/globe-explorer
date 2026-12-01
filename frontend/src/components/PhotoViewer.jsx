import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { CloseIcon } from './Icons.jsx'

/** Full-size photo viewer. Esc closes; left/right arrows move between photos. */
export default function PhotoViewer({ photos, index, onIndex, onClose }) {
  const count = photos.length
  const go = d => onIndex((index + d + count) % count)

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight' && count > 1) go(1)
      else if (e.key === 'ArrowLeft' && count > 1) go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // Portal to <body>: the side panels use backdrop-filter, which would otherwise trap a fixed overlay inside them
  return createPortal(
    <div className="viewer" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={onClose}>
      <img src={photos[index].url} alt={`Photo ${index + 1} of ${count}`} onClick={e => e.stopPropagation()} />
      <button className="viewer-btn close" aria-label="Close viewer" autoFocus onClick={onClose}><CloseIcon /></button>
      {count > 1 && (
        <>
          <button className="viewer-btn prev" aria-label="Previous photo"
            onClick={e => { e.stopPropagation(); go(-1) }}>‹</button>
          <button className="viewer-btn next" aria-label="Next photo"
            onClick={e => { e.stopPropagation(); go(1) }}>›</button>
        </>
      )}
      <p className="viewer-count">{index + 1} / {count}</p>
    </div>,
    document.body
  )
}
