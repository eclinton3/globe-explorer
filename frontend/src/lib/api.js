// Calls to our Spring Boot backend (proxied through Vite at /api)
const API = '/api'

// fetch + status check; resolves to the Response, throws on any non-2xx
async function request(path, options, failMessage) {
  const res = await fetch(`${API}${path}`, options)
  if (!res.ok) {
    let message = failMessage
    try { message = (await res.json()).message || failMessage } catch { /* body wasn't JSON */ }
    throw new Error(message)
  }
  return res
}

const json = body => ({ headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

// Places
export const getPlaces = () => request('/places', undefined, 'Could not load places').then(r => r.json())
export const createPlace = body => request('/places', { method: 'POST', ...json(body) }, 'Could not save place').then(r => r.json())
export const updatePlace = (id, body) => request(`/places/${id}`, { method: 'PUT', ...json(body) }, 'Could not update place').then(r => r.json())
export const deletePlace = id => request(`/places/${id}`, { method: 'DELETE' }, 'Could not delete place')

// Today's drop
export const getDrop = () => request('/drop/today', undefined, 'Could not load the daily drop').then(r => r.json())

// Photos
export const getPhotos = placeId => request(`/places/${placeId}/photos`, undefined, 'Could not load photos').then(r => r.json()) // { max, photos: [{ id, url }] }

export function uploadPhoto(placeId, blob) {
  const body = new FormData()
  body.append('file', blob, 'photo.jpg')
  return request(`/places/${placeId}/photos`, { method: 'POST', body }, 'Upload failed').then(r => r.json())
}

export const deletePhoto = id => request(`/photos/${id}`, { method: 'DELETE' }, 'Could not delete photo')
