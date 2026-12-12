// Project covers are raw full-size screenshots (up to ~1.7 MB each). For
// Cloudinary-hosted images, ask Cloudinary for an auto-format, auto-quality
// copy at card width; every other URL is returned untouched.
export function optimizeImage(url: string | null, width = 900): string | null {
  if (!url) return url
  const match = url.match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/)
  if (!match) return url
  return `${match[1]}f_auto,q_auto,w_${width}/${match[2]}`
}
