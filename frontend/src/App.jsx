import { useEffect, useRef, useState } from 'react'
import GlobeMap from './components/GlobeMap.jsx'
import TopBar from './components/TopBar.jsx'
import DropCard from './components/DropCard.jsx'
import PlaceForm from './components/PlaceForm.jsx'
import PlacesList from './components/PlacesList.jsx'
import StreetView from './components/StreetView.jsx'
import StreetLevelButton from './components/StreetLevelButton.jsx'
import usePersistedState from './hooks/usePersistedState.js'
import usePlaces from './hooks/usePlaces.js'
import usePlaceEditor from './hooks/usePlaceEditor.js'
import * as api from './lib/api.js'
import { SORT_OPTIONS } from './lib/sortPlaces.js'

// Below this zoom the map center is usually an ocean or a whole country, so street view won't find much
const STREET_ZOOM = 4

const isSortOption = v => SORT_OPTIONS.some(o => o.value === v)

// App owns the shared state and wires the pieces together; each component handles its own UI.
export default function App() {
  const globeRef = useRef()

  const [error, setError] = useState('')
  const [drop, setDrop] = useState(null)
  const [showPlaces, setShowPlaces] = useState(false)
  const [zoomedOut, setZoomedOut] = useState(true) // the map starts zoomed out
  const [streetView, setStreetView] = useState(null) // { lat, lng, name } while the street-level viewer is open
  const [focusMode, setFocusMode] = usePersistedState('focusMode', false, v => typeof v === 'boolean')
  const [sort, setSort] = usePersistedState('placesSort', 'newest', isSortOption)

  const { places, refresh, remove } = usePlaces(setError)
  const editor = usePlaceEditor({
    globeRef, refreshPlaces: refresh, onError: setError, onSaved: () => setShowPlaces(true),
  })
  const { pending, editing, spot } = editor

  useEffect(() => {
    api.getDrop().then(setDrop).catch(() => {})
  }, [])

  const flyTo = (lat, lng, zoom) => globeRef.current?.flyTo(lat, lng, zoom)

  // A search suggestion was chosen: go there and pin it
  const selectPlace = place => {
    setError('')
    flyTo(place.lat, place.lng, place.zoom)
    editor.pick(place.lat, place.lng, place.name)
  }

  // Clicking a saved pin on the map: the map already flew there, so just open the panel and edit form
  const openPlace = id => {
    const place = places.find(p => p.id === id)
    if (!place) return
    setShowPlaces(true)
    editor.edit(place, false)
  }

  const removePlace = async id => {
    await remove(id)
    if (editing?.id === id) editor.close()
  }

  const openStreetView = (lat, lng, name) => setStreetView({ lat, lng, name })

  // The main button: street view at the pinned/edited spot if there is one, otherwise the middle of the map
  const enterStreetLevel = () => {
    if (spot) return openStreetView(spot.lat, spot.lng, editor.form.name)
    const center = globeRef.current?.getCenter()
    if (center) openStreetView(center.lat, center.lng, '')
  }

  return (
    <div className="stage">
      <GlobeMap ref={globeRef} places={places} pending={pending} drop={drop} focusMode={focusMode}
        onPick={editor.pick} onPlaceClick={openPlace} onZoom={z => setZoomedOut(z < STREET_ZOOM)} />

      <TopBar placesCount={places.length} showPlaces={showPlaces}
        onTogglePlaces={() => setShowPlaces(v => !v)} onSelectPlace={selectPlace}
        focusMode={focusMode} onToggleFocus={() => setFocusMode(v => !v)} />

      {error && <div className="toast" role="alert">{error}</div>}

      {drop && <DropCard drop={drop} onFly={flyTo} onStreetView={openStreetView} />}

      <div className="dock">
        {spot && (
          <PlaceForm key={editing ? `edit-${editing.id}` : 'new'}
            title={editing ? 'Edit place' : 'New place'}
            submitLabel={editing ? 'Save changes' : 'Save place'}
            coords={spot} placeId={editing?.id} drafts={editor.drafts} onDraftsChange={editor.setDrafts}
            saving={editor.saving} onStreetView={openStreetView} looking={!editing && editor.looking}
            form={editor.form} onChange={editor.changeField} onSubmit={editor.submit} onClose={editor.close} />
        )}
        {showPlaces && (
          <PlacesList places={places} sort={sort} onSortChange={setSort} onFly={(lat, lng) => flyTo(lat, lng)}
            onEdit={editor.edit} editingId={editing?.id}
            onDelete={removePlace} onClose={() => setShowPlaces(false)} />
        )}
      </div>

      {streetView && <StreetView {...streetView} onClose={() => setStreetView(null)} />}

      {!streetView && !spot && !zoomedOut && <div className="reticle" aria-hidden="true" />}

      <StreetLevelButton onClick={enterStreetLevel} target={spot ? 'pin' : 'center'} zoomedOut={zoomedOut && !spot} />

      {!spot && <p className="hint-pill">Click anywhere on the globe to pin a place</p>}
    </div>
  )
}
