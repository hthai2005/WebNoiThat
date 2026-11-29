const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '')

export function mediaUrl(path) {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path
  return `${API_ORIGIN}${path.startsWith('/') ? '' : '/'}${path}`
}

export function productImageSrc(image, { thumb = false } = {}) {
  if (!image) return ''
  const path = thumb
    ? image.thumbnail_url || image.webp_url || image.original_url
    : image.webp_url || image.original_url || image.thumbnail_url
  return mediaUrl(path)
}
