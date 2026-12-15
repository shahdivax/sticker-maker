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
import { env } from './env.js';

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
    env('COBALT_API_URL')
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

const X_HOST = /^(www\.|mobile\.)?(x|twitter|fxtwitter|vxtwitter|fixupx|fixvx)\.com$/;
const tweetId = (url) => (X_HOST.test(url.hostname) ? url.pathname.match(/\/status(?:es)?\/(\d+)/)?.[1] : null);

async function fetchTweet(id) {
  const res = await get(`https://api.fxtwitter.com/status/${id}`);
  if (res.status === 404) throw new ResolveError("That post doesn't exist, or it's private or deleted.", 404);
  if (!res.ok) throw new ResolveError(`X lookup failed (HTTP ${res.status}). Try again in a minute.`, 502);
  const tweet = (await res.json().catch(() => null))?.tweet;
  if (!tweet) throw new ResolveError("Couldn't find that post. It may be private or deleted.", 404);
  return tweet;
}

// For the X video downloader: every video in a post (and in a post it quotes), each with all its MP4 qualities.
// XPost = { id, author: { name, handle }, text, videos: [{ kind, thumb, duration, width, height, quoted, variants: [{ url, width, height, bitrate }] }] }
export async function resolveXPost(raw) {
  const url = assertPublicUrl(raw);
  const id = tweetId(url);
  if (!id) throw new ResolveError('Paste a link to a post on X, like https://x.com/name/status/123…', 400);
  const tweet = await fetchTweet(id);
  const videos = (list, quoted) => (list ?? [])
    .filter((m) => m.type === 'video' || m.type === 'gif')
    .map((m) => ({
      kind: m.type, thumb: m.thumbnail_url, duration: m.duration || null, width: m.width, height: m.height, quoted,
      variants: (m.variants ?? [])
        .filter((v) => v.content_type === 'video/mp4')
        .map((v) => {
          const [, w, h] = v.url.match(/\/(\d+)x(\d+)\//) ?? [];
          return { url: v.url, width: Number(w) || m.width, height: Number(h) || m.height, bitrate: v.bitrate ?? 0 };
        })
        .sort((a, b) => b.height - a.height || b.bitrate - a.bitrate),
    }))
    .filter((v) => v.variants.length);
  const all = [...videos(tweet.media?.all, false), ...videos(tweet.quote?.media?.all, true)];
  // Real file sizes from HEAD requests, in parallel. X's bitrates are ceilings and overstate sizes up to 3×.
  // Capped: Cloudflare's free plan allows 50 outgoing requests per call (one is already the fxtwitter lookup).
  // Past the cap, sizes fall back to the bitrate estimate in the browser.
  await Promise.all(all.flatMap((v) => v.variants).slice(0, 40).map(async (variant) => {
    const res = await fetch(variant.url, { method: 'HEAD', headers: { 'user-agent': UA }, signal: AbortSignal.timeout(4000) }).catch(() => null);
    variant.bytes = Number(res?.headers.get('content-length')) || null;
  }));
  return {
    id,
    author: { name: tweet.author?.name ?? '', handle: tweet.author?.screen_name ?? '' },
    text: tweet.text ?? '',
    videos: all,
  };
}

async function x(url) {
  const id = tweetId(url);
  if (!id) return null;
  const tweet = await fetchTweet(id);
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
  const api = env('COBALT_API_URL');
  if (!api) return null;
  const res = await get(api, {
    method: 'POST',
    headers: {
      accept: 'application/json', 'content-type': 'application/json',
      ...(env('COBALT_API_KEY') && { authorization: `Api-Key ${env('COBALT_API_KEY')}` }),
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
