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

// Three sources, started a little apart; the first good answer wins and the rest are cancelled.
// 1. X's own embed API (what embedded tweets use). Fast and lists every quality, but it needs a browser user agent.
// 2. fxtwitter. From Cloudflare's network about half its calls hang, so it's a backup there.
// 3. vxtwitter. Only one quality per video, so it's the last resort.
// All three are reshaped into fxtwitter's format.
const BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const X_SOURCES = [
  {
    delay: 0, headers: { 'user-agent': BROWSER_UA },
    url: (id) => `https://cdn.syndication.twimg.com/tweet-result?id=${id}&token=a&lang=en`,
    parse: (d) => (d?.__typename === 'Tweet' ? fromSyndication(d) : null),
  },
  { delay: 1500, url: (id) => `https://api.fxtwitter.com/status/${id}`, parse: (d) => d?.tweet },
  { delay: 3000, url: (id) => `https://api.vxtwitter.com/i/status/${id}`, parse: (d) => (d?.tweetID ? fromVx(d) : null) },
];
const missing = () => new ResolveError("Couldn't find that post. It may be private or deleted.", 404);

async function fetchTweet(id) {
  const done = new AbortController();
  let answered = false; // a source replied but had no such post
  const ask = async ({ delay, url, parse, headers }) => {
    if (delay) await new Promise((r) => setTimeout(r, delay));
    if (done.signal.aborted) throw new Error('not needed');
    const res = await get(url(id), { headers, signal: AbortSignal.any([done.signal, AbortSignal.timeout(8000)]) });
    if (res.status === 404) { answered = true; throw missing(); }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const tweet = parse(await res.json().catch(() => null));
    if (!tweet) { answered = true; throw missing(); }
    return tweet;
  };
  try {
    return await Promise.any(X_SOURCES.map(ask));
  } catch {
    if (answered) throw missing();
    throw new ResolveError('X lookup failed. Try again in a minute.', 502);
  } finally {
    done.abort(); // stop the other source once one has answered
  }
}

// X's embed API reply, reshaped like fxtwitter's. Photos stay in the list so /photo/N numbering still lines up.
function fromSyndication(d) {
  const media = (list) => ({
    all: (list ?? []).map((m) => ({
      type: m.type === 'animated_gif' ? 'gif' : m.type,
      thumbnail_url: m.media_url_https,
      width: m.original_info?.width, height: m.original_info?.height,
      duration: m.video_info?.duration_millis ? m.video_info.duration_millis / 1000 : null,
      variants: m.video_info?.variants ?? [],
    })),
  });
  return {
    author: { name: d.user?.name, screen_name: d.user?.screen_name },
    text: d.text,
    media: media(d.mediaDetails),
    quote: d.quoted_tweet ? { media: media(d.quoted_tweet.mediaDetails) } : null,
  };
}

// vxtwitter's reply, reshaped like fxtwitter's. It gives one MP4 per video, so there's a single quality.
function fromVx(d) {
  const media = (list) => ({
    all: (list ?? []).map((m) => ({
      type: m.type === 'image' ? 'photo' : m.type,
      url: m.url, thumbnail_url: m.thumbnail_url,
      width: m.size?.width, height: m.size?.height,
      duration: m.duration_millis ? m.duration_millis / 1000 : null,
      variants: m.type === 'image' ? [] : [{ content_type: 'video/mp4', url: m.url, bitrate: 0 }],
    })),
  });
  return {
    author: { name: d.user_name, screen_name: d.user_screen_name },
    text: d.text,
    media: media(d.media_extended),
    quote: d.qrt ? { media: media(d.qrt.media_extended) } : null,
  };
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
