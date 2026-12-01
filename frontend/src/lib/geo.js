// GeoJSON helpers and OpenStreetMap (Nominatim) lookups
export const EMPTY = { type: 'FeatureCollection', features: [] }

export const fc = items => ({
  type: 'FeatureCollection',
  features: items.map(p => ({
    type: 'Feature',
    properties: { id: p.id, name: p.name || '' },
    geometry: { type: 'Point', coordinates: [p.lng, p.lat] },
  })),
})

// Map zoom -> Nominatim zoom (3 = country ... 18 = building), so closer in means a more specific name
export async function reverseName(lat, lng, mapZoom) {
  const zoom = Math.min(18, Math.max(3, Math.round(mapZoom * 1.5)))
  const r = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=${zoom}&accept-language=en&lat=${lat}&lon=${lng}`
  )
  const d = await r.json()
  if (d.error) return ''
  const a = d.address || {}
  const place = a.city || a.town || a.village || a.hamlet || a.county || a.state || a.region
  return [place, a.country].filter(Boolean).join(', ') || d.name || ''
}

// How far to zoom for each kind of result Photon returns
const ZOOM_BY_TYPE = { country: 3.5, state: 5, county: 6, city: 9, district: 11, locality: 11, street: 14, house: 16 }

// Search-as-you-type suggestions from Photon (komoot's public instance, built for autocomplete).
// Note: Nominatim's public servers forbid autocomplete, which is why we don't use it here.
export async function suggestPlaces(query, signal) {
  const r = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=6&lang=en`, { signal })
  if (!r.ok) throw new Error('Search failed')
  const data = await r.json()
  return data.features.map(f => {
    const p = f.properties
    const [lng, lat] = f.geometry.coordinates
    const title = p.name || [p.street, p.housenumber].filter(Boolean).join(' ') || p.city || p.country || 'Unnamed place'
    const context = [...new Set([p.city, p.state, p.country].filter(c => c && c !== title))]
    return {
      id: `${p.osm_type}${p.osm_id}`,
      title,
      subtitle: context.join(', '),
      name: [title, p.country].filter((x, i) => x && (i === 0 || x !== title)).join(', '), // name saved with the pin
      lat, lng,
      zoom: ZOOM_BY_TYPE[p.type] ?? 12,
    }
  })
}
