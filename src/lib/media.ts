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

/**
 * Where the animal sits in each picture (CSS object-position), so a cropped frame keeps the whole animal in view.
 * Keys are photo names (src/assets/photos) or video ids (their poster). Anything not listed is centred.
 */
const focusMap: Record<string, string> = {
  'galactico-fiv': '50% 72%',
  'amira-lote29': '50% 40%',
  'nelore-toro': '50% 62%',
  'gran-campeona-ternera': '50% 35%',
  'perene-expocruz': '50% 70%',
  'otima-fiv': '50% 70%',
  'genio-retrato': '50% 30%',
  'campo-futuro': '50% 70%',
  'expocruz-presente': '50% 30%',
};
export const focus = (key?: string) => (key && focusMap[key]) || '50% 50%';

/** Photos in the content sheet can be a key from src/assets/photos or a link (Google Drive or any https image). */
export const isUrl = (s?: string) => !!s && /^https?:\/\//.test(s);
export const hasPhoto = (key?: string) => !!key && (isUrl(key) || !!photos[`../assets/photos/${key}.jpg`]);
/** A Google Drive share link becomes Drive's resized-image link; other links are used as given. */
export function remoteImg(url: string, width = 1600): string {
  const id = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/)?.[1];
  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w${width}` : url;
}
