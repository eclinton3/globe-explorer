import { useCallback, useEffect, useState } from 'react'
import * as api from '../lib/api.js'

// The saved places list: loads once, refreshes on demand, removes one at a time.
// `onError(message)` is called if the backend can't be reached on load.
export default function usePlaces(onError) {
  const [places, setPlaces] = useState([])

  useEffect(() => {
    api.getPlaces().then(setPlaces)
      .catch(() => onError('Cannot reach the backend. Is it running on port 8080?'))
  }, [])

  // Re-fetch so the list keeps the server's date order. Throws if the backend is unreachable.
  const refresh = useCallback(async () => setPlaces(await api.getPlaces()), [])

  const remove = async id => {
    await api.deletePlace(id)
    setPlaces(list => list.filter(p => p.id !== id))
  }

  return { places, refresh, remove }
}
