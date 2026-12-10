// Turns any link a user pastes into a list of downloadable media files.
//
// Media = { url, kind: 'video' | 'gif', thumb?, width?, height? }
//
// Resolvers run in order; the first one that returns media wins:
//   1. x       – x.com / twitter.com posts, via the public fxtwitter API
//   2. page    – a direct link to a video/GIF file, or any web page that
//                advertises its media in <meta> tags (Giphy, Tenor, Tumblr…)
//   3. cobalt  – optional: a cobalt instance (https://github.com/imputnet/cobalt)
//                for YouTube, Instagram, TikTok, Reddit and friends.
//                Set COBALT_API_URL (and COBALT_API_KEY if it needs one).

import { assertPublicUrl, ResolveError } from './safe-url.js';

export { ResolveError };
export const UA = 'Mozilla/5.0 (compatible; StickerMaker/1.0)';
const TIMEOUT = 10_000;

export async function resolveMedia(raw) {
  const url = assertPublicUrl(raw);
  for (const resolver of [x, page, cobalt]) {
    const media = await resolver(url);
    if (media?.length) return media;
  }
  throw new ResolveError(
    process.env.COBALT_API_URL
      ? "Couldn't find a video or GIF at that link."
      : "Couldn't find a video or GIF at that link. YouTube, Instagram, TikTok and Reddit need a cobalt server; see the README.",
  );
}

function get(url, init = {}) {
  return fetch(url, {
    redirect: 'follow',
    signal: AbortSignal.timeout(TIMEOUT),
    ...init,
    headers: { 'user-agent': UA, ...init.headers },
  });
}

const kindOf = (type = '', url = '') => {
  if (type.startsWith('video/') || /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url)) return 'video';
  if (type === 'image/gif' || /\.gif(\?|$)/i.test(url)) return 'gif';
  return null;
};

async function x(url) {
  if (!/^(www\.|mobile\.)?(x|twitter|fxtwitter|vxtwitter|fixupx)\.com$/.test(url.hostname)) return null;
  const id = url.pathname.match(/\/status(?:es)?\/(\d+)/)?.[1];
  if (!id) return null;
  const res = await get(`https://api.fxtwitter.com/status/${id}`);
  if (res.status === 404) throw new ResolveError("That post doesn't exist or is private.", 404);
  if (!res.ok) throw new ResolveError(`X lookup failed (HTTP ${res.status}).`, 502);
  const { tweet } = await res.json();
  // Animated GIFs on X are served as MP4. Photos can't become animated stickers, so they're skipped.
  // `index` keeps the clip's place in the post (photos included) so /photo/N and /video/N links pick
  // the right one. Clips from a quoted post come after the post's own and have no index.
  const clips = (list, own) => (list ?? [])
    .map((m, i) => ({ m, i }))
    .filter(({ m }) => m.type === 'video' || m.type === 'gif')
    .map(({ m, i }) => ({
      url: bestVariant(m), kind: 'video', thumb: m.thumbnail_url, width: m.width, height: m.height,
      ...(own && { index: i }),
    }));
  return [...clips(tweet?.media?.all, true), ...clips(tweet?.quote?.media?.all, false)];
}

const bestVariant = (m) =>
  // Highest bitrate MP4 at or below 720p keeps files small enough to stay under 20 MB.
  (m.variants ?? [])
    .filter((v) => v.content_type === 'video/mp4')
    .sort((a, b) => (b.bitrate ?? 0) - (a.bitrate ?? 0))
    .find((v) => (v.bitrate ?? 0) <= 2_200_000)?.url ?? m.url;

async function page(url) {
  const res = await get(url, { headers: { accept: 'text/html,video/*,image/gif;q=0.9,*/*;q=0.8' } }).catch(() => null);
  if (!res?.ok) return null;
  const type = res.headers.get('content-type') ?? '';
  const kind = kindOf(type);
  if (kind || !type.includes('html')) {
    res.body?.cancel();
    return kind ? [{ url: res.url, kind }] : null;
  }
  const html = (await res.text()).slice(0, 2_000_000);
  const meta = {};
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const key = attr(tag, 'property') ?? attr(tag, 'name');
    const value = attr(tag, 'content');
    if (key && value) (meta[key.toLowerCase()] ??= []).push(decode(value));
  }
  const thumb = meta['og:image']?.[0];
  const candidates = [
    ...(meta['og:video:secure_url'] ?? []), ...(meta['og:video:url'] ?? []), ...(meta['og:video'] ?? []),
    ...(meta['twitter:player:stream'] ?? []),
    ...(meta['og:image'] ?? []).filter((u) => kindOf('', u) === 'gif'),
  ];
  // A page's tags are usually formats of the same clip, so take the first (MP4 before GIF).
  const best = candidates
    .map((u) => { try { return new URL(u, res.url).href; } catch { return null; } })
    .find((u) => u && kindOf('', u));
  return best ? [{ url: best, kind: kindOf('', best), thumb }] : null;
}

const attr = (tag, name) => tag.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i'))?.slice(2).find((v) => v != null);
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

async function cobalt(url) {
  const api = process.env.COBALT_API_URL;
  if (!api) return null;
  const res = await get(api, {
    method: 'POST',
    headers: {
      accept: 'application/json', 'content-type': 'application/json',
      ...(process.env.COBALT_API_KEY && { authorization: `Api-Key ${process.env.COBALT_API_KEY}` }),
    },
    body: JSON.stringify({ url: url.href, downloadMode: 'mute', videoQuality: '720' }),
  });
  const data = await res.json().catch(() => ({}));
  if (data.status === 'tunnel' || data.status === 'redirect') return [{ url: data.url, kind: 'video' }];
  if (data.status === 'picker') {
    return data.picker
      .filter((p) => p.type === 'video' || p.type === 'gif')
      .map((p) => ({ url: p.url, kind: 'video', thumb: p.thumb }));
  }
  if (data.status === 'error') throw new ResolveError(`The media service couldn't read that link (${data.error?.code}).`, 502);
  return null;
}
