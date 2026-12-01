import { useEffect, useState } from 'react'
import * as api from '../lib/api.js'
import { resizeImage } from '../lib/resizeImage.js'

const DEFAULT_MAX = 10 // the server enforces the real limit; this just sizes the counter before it answers

/**
 * The photos behind a PhotoGallery.
 * - Saved place (`placeId` set): photos load from, and upload to, the server right away.
 * - New place (no `placeId`): photos wait in `drafts` (owned by the parent) and upload when the place is saved.
 * Returns { photos, max, busy, error, addFiles(fileList), remove(id) }; every photo is { id, url }.
 */
export default function usePhotos(placeId, drafts, onDraftsChange) {
  const isDraft = placeId == null
  const [saved, setSaved] = useState([])
  const [max, setMax] = useState(DEFAULT_MAX)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const photos = isDraft ? drafts : saved

  useEffect(() => {
    setError('')
    if (isDraft) return
    let cancelled = false
    setSaved([])
    api.getPhotos(placeId)
      .then(d => { if (!cancelled) { setSaved(d.photos); setMax(d.max) } })
      .catch(() => { if (!cancelled) setError('Could not load photos.') })
    return () => { cancelled = true }
  }, [placeId, isDraft])

  const addFiles = async fileList => {
    const files = [...fileList]
    if (!files.length || busy) return
    const room = Math.max(max - photos.length, 0)
    const batch = files.slice(0, room)
    const problems = []
    if (files.length > batch.length) {
      problems.push(`Only ${room} more photo${room === 1 ? '' : 's'} fit (max ${max}); skipped ${files.length - batch.length}.`)
    }
    setBusy(true)
    const added = []
    for (const file of batch) {
      try {
        const blob = await resizeImage(file)
        if (isDraft) {
          added.push({ id: crypto.randomUUID(), blob, url: URL.createObjectURL(blob) })
        } else {
          const photo = await api.uploadPhoto(placeId, blob)
          setSaved(prev => [...prev, photo])
        }
      } catch (e) {
        problems.push(`${file.name}: ${e.message}`)
      }
    }
    if (isDraft && added.length) onDraftsChange([...drafts, ...added])
    setBusy(false)
    setError(problems.join(' '))
  }

  const remove = async id => {
    if (isDraft) {
      const gone = drafts.find(d => d.id === id)
      if (gone) URL.revokeObjectURL(gone.url)
      onDraftsChange(drafts.filter(d => d.id !== id))
      return
    }
    try {
      await api.deletePhoto(id)
      setSaved(prev => prev.filter(p => p.id !== id))
    } catch { setError('Could not delete that photo.') }
  }

  return { photos, max, busy, error, addFiles, remove }
}
