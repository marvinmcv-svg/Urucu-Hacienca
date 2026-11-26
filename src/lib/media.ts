import type { ImageMetadata } from 'astro';

const photos = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/*.jpg', { eager: true });

export function photo(id: string): ImageMetadata {
  const m = photos[`../assets/photos/${id}.jpg`];
  if (!m) throw new Error(`Unknown photo: ${id}`);
  return m.default;
}
export const videoSrc = (id: string) => `/media/video/${id}.mp4`;
export const posterSrc = (id: string) => `/media/poster/${id}.jpg`;
const landscape = new Set(['abby-lote42', 'genio-semen']);
export const isLandscape = (id: string) => landscape.has(id);

/** Photos in the content sheet can be a key from src/assets/photos or a link (Google Drive or any https image). */
export const isUrl = (s?: string) => !!s && /^https?:\/\//.test(s);
export const hasPhoto = (key?: string) => !!key && (isUrl(key) || !!photos[`../assets/photos/${key}.jpg`]);
/** A Google Drive share link becomes Drive's resized-image link; other links are used as given. */
export function remoteImg(url: string, width = 1600): string {
  const id = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/)?.[1];
  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w${width}` : url;
}
