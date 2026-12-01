// Everything drawn on top of the base map: our data sources, pin layers, and the
// small behaviours attached to them. GlobeMap calls these; none of them touch React.
import { Popup } from 'maplibre-gl'
import { EMPTY } from './geo.js'
import { applyPalette } from './palette.js'

const AMBER = '#f2b950' // today's drop
const TEAL = '#5fd0c0' // your places
const WHITE = '#ffffff'

// Zoom-scaled pin radius; focus mode makes your pins larger so they stand out
const placeRadius = focus => ['interpolate', ['linear'], ['zoom'], 1, focus ? 5.5 : 4, 8, focus ? 12 : 9]

// Projection, palette and the soft blue atmosphere glow. Runs whenever the base style loads.
export function applyGlobeLook(map) {
  map.setProjection({ type: 'globe' })
  applyPalette(map)
  try {
    map.setSky({
      'sky-color': '#1d4f7a', 'horizon-color': '#4fb3d9',
      'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, 1, 7, 0],
    })
  } catch { /* older/newer API: skip the glow */ }
}

// Sources and circle layers for the drop, your places and the pending pin (drawn bottom to top)
export function addPinLayers(map) {
  for (const id of ['places', 'pending', 'drop']) map.addSource(id, { type: 'geojson', data: EMPTY })

  map.addLayer({ id: 'drop-pulse', type: 'circle', source: 'drop',
    paint: { 'circle-radius': 8, 'circle-color': AMBER, 'circle-opacity': 0.5 } })
  map.addLayer({ id: 'drop-dot', type: 'circle', source: 'drop',
    paint: { 'circle-radius': 6, 'circle-color': AMBER, 'circle-stroke-color': WHITE, 'circle-stroke-width': 1.5 } })
  map.addLayer({ id: 'places-halo', type: 'circle', source: 'places',
    paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, 10, 8, 20],
             'circle-color': TEAL, 'circle-opacity': 0.25, 'circle-blur': 0.8 } })
  map.addLayer({ id: 'places-circle', type: 'circle', source: 'places',
    paint: { 'circle-radius': placeRadius(false), 'circle-color': TEAL,
             'circle-stroke-color': WHITE, 'circle-stroke-width': 1.5 } })
  map.addLayer({ id: 'pending-circle', type: 'circle', source: 'pending',
    paint: { 'circle-radius': 8, 'circle-color': WHITE,
             'circle-stroke-color': '#08211d', 'circle-stroke-width': 2 } })
}

// Pointer cursor and a name tooltip while hovering one of your pins
export function addHoverPopup(map) {
  const popup = new Popup({ closeButton: false, closeOnClick: false, offset: 12 })
  map.on('mouseenter', 'places-circle', e => {
    map.getCanvas().style.cursor = 'pointer'
    const f = e.features[0]
    popup.setLngLat(f.geometry.coordinates).setText(f.properties.name).addTo(map)
  })
  map.on('mouseleave', 'places-circle', () => {
    map.getCanvas().style.cursor = ''
    popup.remove()
  })
}

// Focus mode: hide every label and icon and enlarge your pins
export function applyFocusMode(map, focusMode) {
  for (const l of map.getStyle().layers) {
    if (l.type === 'symbol') map.setLayoutProperty(l.id, 'visibility', focusMode ? 'none' : 'visible')
  }
  map.setPaintProperty('places-circle', 'circle-radius', placeRadius(focusMode))
  map.setPaintProperty('places-halo', 'circle-opacity', focusMode ? 0.45 : 0.25)
}

// Pulsing ring around today's drop. Returns a function that stops the animation.
export function startDropPulse(map) {
  const start = performance.now()
  let raf
  const tick = now => {
    const t = ((now - start) % 1800) / 1800
    map.setPaintProperty('drop-pulse', 'circle-radius', 8 + 26 * t)
    map.setPaintProperty('drop-pulse', 'circle-opacity', 0.5 * (1 - t))
    raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(raf)
}
