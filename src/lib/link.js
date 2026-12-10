// Pasted links → media files, via the /api functions in ../../api.
// Media = { url, kind: 'video' | 'gif', thumb?, width?, height? }

export async function resolveLink(link) {
  let res;
  try {
    res = await fetch(`/api/resolve?url=${encodeURIComponent(link)}`);
  } catch {
    throw new Error("Couldn't reach the link service. Check your connection.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `Link lookup failed (HTTP ${res.status}).`);
  return data.media;
}

// Which item the link itself points at, e.g. x.com/…/photo/2 → 1. null when it doesn't say.
export function linkedIndex(link) {
  const n = link.match(/\/(?:photo|video)\/(\d+)\/?(?:[?#]|$)/)?.[1];
  return n ? Number(n) - 1 : null;
}

// Download straight from the media host when it allows it; otherwise stream through /api/media.
export async function downloadMedia(media) {
  // No Referer: some hosts (video.twimg.com) refuse hotlinks from other sites but allow plain requests.
  const direct = await fetch(media.url, { referrerPolicy: 'no-referrer' }).catch(() => null);
  if (direct?.ok) return direct.blob();
  const res = await fetch(`/api/media?url=${encodeURIComponent(media.url)}`);
  if (!res.ok) throw new Error((await res.text()) || `Download failed (HTTP ${res.status}).`);
  return res.blob();
}
