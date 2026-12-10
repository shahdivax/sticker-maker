// X video downloader: look a post up through /api/x, then download MP4s straight from video.twimg.com
// (it sends Access-Control-Allow-Origin: *), so the files never pass through our server.

export async function lookupPost(link) {
  let res;
  try {
    res = await fetch(`/api/x?url=${encodeURIComponent(link)}`);
  } catch {
    throw new Error("Couldn't reach the link service. Check your connection.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `Lookup failed (HTTP ${res.status}).`);
  return data;
}

// Bytes: the real size the server read, else an estimate from bitrate × length, else null.
export const estimateBytes = (variant, duration) =>
  variant.bytes ?? (variant.bitrate && duration ? (variant.bitrate * duration) / 8 : null);

export const formatBytes = (b) => (b >= 1e9 ? `${(b / 1e9).toFixed(1)} GB` : b >= 1e6 ? `${Math.round(b / 1e6)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);
export const formatTime = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
export const qualityName = (h) => (h >= 2160 ? '4K' : h >= 1440 ? '1440p' : h >= 1080 ? 'Full HD' : h >= 720 ? 'HD' : 'SD');

// Download into memory with progress (0..1, or null when the size is unknown), then hand back a Blob.
export async function fetchWithProgress(url, onProgress, signal) {
  // video.twimg.com refuses requests whose Referer is another site (403), but allows ones with none.
  const res = await fetch(url, { signal, referrerPolicy: 'no-referrer' });
  if (!res.ok) throw new Error(`X refused the download (HTTP ${res.status}).`);
  const total = Number(res.headers.get('content-length')) || 0;
  const reader = res.body.getReader();
  const chunks = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.byteLength;
    onProgress?.(total ? got / total : null, got);
  }
  return new Blob(chunks, { type: 'video/mp4' });
}

export function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000); // give slow phones time to start the save
}

// The sticker maker takes files up to 20 MB, so pick the best quality that fits.
export function stickerVariant(video) {
  const fits = video.variants.filter((v) => (estimateBytes(v, video.duration) ?? 0) < 18e6 && v.height <= 720);
  return fits[0] ?? video.variants.at(-1);
}
