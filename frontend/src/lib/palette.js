// Globe palette: a blue-slate family with a little green and warmth, kept darker than the
// pins (teal and amber) so your places stay the brightest things on the map. Tweak freely.
export const P = {
  land: '#1b2633', urban: '#222f3f', water: '#0a2036', coast: '#1f5b86', waterway: '#124066',
  park: '#17352f', wood: '#12302a', sand: '#2e2c28', ice: '#2f4256', building: '#27374c',
  boundary: '#7a9bbd', roadMajor: '#46607a', roadMinor: '#2d4054', roadCasing: '#121b26',
  label: '#d3deea', placeLabel: '#f1f6fb', halo: '#0b1422',
}

// Recolor the dark style by matching layer ids/types (OpenMapTiles naming). Unknown layers are left alone.
export function applyPalette(map) {
  const set = (id, prop, val) => { try { map.setPaintProperty(id, prop, val) } catch { /* layer lacks that property */ } }
  for (const l of map.getStyle().layers) {
    const id = l.id.toLowerCase()
    if (l.type === 'background') set(l.id, 'background-color', P.land)
    else if (l.type === 'fill') {
      if (/water/.test(id)) { set(l.id, 'fill-color', P.water); set(l.id, 'fill-outline-color', P.coast) }
      else if (/ice|glacier/.test(id)) set(l.id, 'fill-color', P.ice)
      else if (/sand|beach|desert/.test(id)) set(l.id, 'fill-color', P.sand)
      else if (/wood|forest/.test(id)) set(l.id, 'fill-color', P.wood)
      else if (/park|nature|reserve|grass|farm|scrub|meadow|garden/.test(id)) set(l.id, 'fill-color', P.park)
      else if (/building/.test(id)) set(l.id, 'fill-color', P.building)
      else if (/residential|urban|commercial|industrial|retail/.test(id)) set(l.id, 'fill-color', P.urban)
      else if (/^land/.test(id)) set(l.id, 'fill-color', P.land)
    } else if (l.type === 'line') {
      if (/waterway/.test(id)) set(l.id, 'line-color', P.waterway)
      else if (/boundary|admin/.test(id)) set(l.id, 'line-color', P.boundary)
      else if (/casing/.test(id)) set(l.id, 'line-color', P.roadCasing)
      else if (/motorway|trunk|primary/.test(id)) set(l.id, 'line-color', P.roadMajor)
      else if (/road|street|highway|secondary|tertiary|minor|service|path|bridge|tunnel|rail/.test(id)) set(l.id, 'line-color', P.roadMinor)
    } else if (l.type === 'symbol') {
      set(l.id, 'text-color', /place|city|town|country|state/.test(id) ? P.placeLabel : P.label)
      set(l.id, 'text-halo-color', P.halo)
    }
  }
}
