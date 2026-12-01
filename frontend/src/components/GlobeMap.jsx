import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Map as MapLibreMap, NavigationControl, setWorkerUrl } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { fc } from '../lib/geo.js'
import { addHoverPopup, addPinLayers, applyFocusMode, applyGlobeLook, startDropPulse } from '../lib/mapLayers.js'

setWorkerUrl(workerUrl) // MapLibre v6 + Vite: bundle the worker

const STYLE_URL = 'https://tiles.openfreemap.org/styles/dark' // dark OSM style: roads, cities, buildings. Free, no key.

// A ref that always holds the latest value, for handlers that are registered only once
function useLatest(value) {
  const ref = useRef(value)
  ref.current = value
  return ref
}

/**
 * The 3D globe. Owns the MapLibre instance; what gets drawn lives in lib/mapLayers.js.
 * Props: places, pending (the clicked spot), drop (today's drop), focusMode,
 * onPick(lat, lng) for clicks on empty map, onPlaceClick(id) for clicks on a saved pin,
 * onZoom(zoom) as the camera zooms.
 * The parent can call ref.current.flyTo(lat, lng, zoom), .getZoom() and .getCenter().
 */
const GlobeMap = forwardRef(function GlobeMap({ places, pending, drop, focusMode, onPick, onPlaceClick, onZoom }, ref) {
  const mapEl = useRef()
  const mapRef = useRef()
  const onPickRef = useLatest(onPick)
  const onPlaceClickRef = useLatest(onPlaceClick)
  const onZoomRef = useLatest(onZoom)
  const [ready, setReady] = useState(false)

  useImperativeHandle(ref, () => ({
    flyTo: (lat, lng, zoom = 5) => mapRef.current?.flyTo({ center: [lng, lat], zoom, duration: 1800 }),
    getZoom: () => mapRef.current?.getZoom() ?? 2,
    getCenter: () => {
      const c = mapRef.current?.getCenter().wrap() // wrap keeps longitude within -180..180
      return c ? { lat: c.lat, lng: c.lng } : null
    },
  }), [])

  // Create the map once
  useEffect(() => {
    const map = new MapLibreMap({ container: mapEl.current, style: STYLE_URL, center: [0, 0], zoom: 2 })
    mapRef.current = map
    map.addControl(new NavigationControl({ visualizePitch: true }), 'bottom-right')
    if (import.meta.env.DEV) window.map = map // handy for tuning in the browser console

    map.on('style.load', () => applyGlobeLook(map))

    map.on('load', () => {
      addPinLayers(map)
      addHoverPopup(map)
      setReady(true)
    })

    map.on('zoom', () => onZoomRef.current?.(map.getZoom()))

    map.on('click', e => {
      const hit = map.queryRenderedFeatures(e.point, { layers: ['places-circle'] })
      if (hit.length) { // clicked a saved pin: fly to it, then let the app open its panel and edit form
        const [lng, lat] = hit[0].geometry.coordinates
        map.flyTo({ center: [lng, lat], zoom: Math.max(map.getZoom(), 5), duration: 1200 })
        onPlaceClickRef.current(hit[0].properties.id)
        return
      }
      const { lng, lat } = e.lngLat.wrap()
      onPickRef.current(lat, lng)
    })

    return () => { map.remove(); mapRef.current = null }
  }, [])

  // Keep map sources in sync with props
  useEffect(() => {
    if (ready) mapRef.current.getSource('places').setData(fc(places))
  }, [ready, places])

  useEffect(() => {
    if (ready) mapRef.current.getSource('pending').setData(fc(pending ? [pending] : []))
  }, [ready, pending])

  useEffect(() => {
    if (ready) applyFocusMode(mapRef.current, focusMode)
  }, [ready, focusMode])

  // Daily drop marker with a pulsing ring
  useEffect(() => {
    if (!ready || !drop) return
    const map = mapRef.current
    map.getSource('drop').setData(fc([drop]))
    return startDropPulse(map)
  }, [ready, drop])

  return <div ref={mapEl} className="map" />
})

export default GlobeMap
