const MAX_EDGE = 1600 // longest side, in pixels
const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp']

/**
 * Shrinks a photo and re-encodes it as JPEG in the browser before upload.
 * Re-encoding also drops hidden metadata such as GPS coordinates.
 */
export async function resizeImage(file) {
  if (!OK_TYPES.includes(file.type)) throw new Error('only JPEG, PNG, or WebP images are supported')

  let bitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }) // respects phone rotation
  } catch {
    throw new Error('could not read this image')
  }

  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height))
  const w = Math.round(bitmap.width * scale)
  const h = Math.round(bitmap.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#ffffff' // JPEG has no transparency, so flatten PNGs onto white
  ctx.fillRect(0, 0, w, h)
  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()

  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85))
  if (!blob) throw new Error('could not process this image')
  return blob
}
