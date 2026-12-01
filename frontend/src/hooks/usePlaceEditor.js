import { useRef, useState } from 'react'
import * as api from '../lib/api.js'
import { reverseName } from '../lib/geo.js'

const today = () => new Date().toISOString().slice(0, 10)
const emptyForm = () => ({ name: '', visitedOn: today(), notes: '' })

// How far in the map flies when you open a saved place (never zooms out)
const EDIT_MIN_ZOOM = 4

/**
 * Everything about the one place form, for both "new place" and "edit place":
 * the pinned spot, the field values, draft photos, and saving.
 *
 * globeRef: the GlobeMap handle (for flying and zoom-aware name lookup)
 * refreshPlaces(): re-fetch the list after a save (may throw)
 * onSaved(): called after a successful save so the app can show the places panel
 * onError(message): shows (or with '' clears) the app's toast
 */
export default function usePlaceEditor({ globeRef, refreshPlaces, onSaved, onError }) {
  const lookupId = useRef(0) // only the latest name lookup may fill the field
  const nameTouched = useRef(false) // true once the person types a name themselves

  const [pending, setPending] = useState(null) // the spot being added: { lat, lng }
  const [editing, setEditing] = useState(null) // the saved place being edited
  const [looking, setLooking] = useState(false)
  const [drafts, setDrafts] = useState([]) // photos chosen for a new place, uploaded once it's saved
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(emptyForm)

  const spot = editing || pending // where the form is pointing, if it is open

  // Draft photos are in-browser blobs; free them when the new-place form goes away
  const clearDrafts = () => {
    drafts.forEach(d => URL.revokeObjectURL(d.url))
    setDrafts([])
  }

  const close = () => { clearDrafts(); setPending(null); setEditing(null) }

  const changeField = (field, value) => {
    if (field === 'name') nameTouched.current = true // don't overwrite what they typed with a lookup
    setForm(f => ({ ...f, [field]: value }))
  }

  // Select a spot to add. With a name (from search) we use it; otherwise we look one up.
  const pick = async (lat, lng, name) => {
    nameTouched.current = false
    setEditing(null) // clicking the map starts a new place instead
    setPending({ lat, lng })
    setForm(f => ({ ...f, name: name || '' }))
    if (name) return
    const id = ++lookupId.current
    setLooking(true)
    try {
      const found = await reverseName(lat, lng, globeRef.current.getZoom())
      if (id === lookupId.current && !nameTouched.current) setForm(f => ({ ...f, name: found }))
    } catch { /* leave blank; the person can type it */ }
    finally { if (id === lookupId.current) setLooking(false) }
  }

  const edit = (place, fly = true) => {
    clearDrafts()
    setPending(null)
    setEditing(place)
    setForm({ name: place.name, visitedOn: place.visitedOn ?? '', notes: place.notes ?? '' })
    if (fly) globeRef.current?.flyTo(place.lat, place.lng, Math.max(globeRef.current.getZoom(), EDIT_MIN_ZOOM))
  }

  // Create or update the place; for a new one, upload its draft photos afterwards
  const submit = async e => {
    e.preventDefault()
    if (saving) return
    const body = { name: form.name, visitedOn: form.visitedOn || null, notes: form.notes || null, lat: spot.lat, lng: spot.lng }
    setSaving(true)
    try {
      let created = null
      try {
        if (editing) await api.updatePlace(editing.id, body)
        else created = await api.createPlace(body)
      } catch {
        onError('Could not save that place. Check the name and date.')
        return
      }

      let failed = 0
      if (created) {
        for (const d of drafts) {
          try { await api.uploadPhoto(created.id, d.blob) } catch { failed++ }
        }
      }
      try { await refreshPlaces() } catch { /* the list refreshes on the next load */ }
      onSaved()

      if (failed) { // place is saved; reopen it so the missing photos can be added again
        clearDrafts(); setPending(null); setEditing(created)
        onError(`Saved, but ${failed} photo${failed === 1 ? '' : 's'} didn't upload. Add ${failed === 1 ? 'it' : 'them'} again below.`)
      } else {
        close(); setForm(emptyForm()); onError('')
      }
    } finally {
      setSaving(false)
    }
  }

  return {
    pending, editing, spot, looking, saving, form, drafts,
    setDrafts, changeField, pick, edit, close, submit,
  }
}
