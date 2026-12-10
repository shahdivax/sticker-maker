// GET /api/media?url=<media file>  →  the file's bytes, streamed.
// Used when a media host doesn't allow the browser to download it directly (no CORS).
// Streaming keeps the response clear of Vercel's 4.5 MB buffered-response limit.
import { assertPublicUrl } from '../server/safe-url.js';
import { UA } from '../server/resolve.js';

const MAX_BYTES = 20e6;

export async function GET(request) {
  let url;
  try {
    url = assertPublicUrl(new URL(request.url).searchParams.get('url'));
  } catch (err) {
    return new Response(err.message, { status: 400 });
  }
  const upstream = await fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(20_000) }).catch(() => null);
  if (!upstream?.ok) return new Response(`Upstream returned ${upstream?.status ?? 'no response'}.`, { status: 502 });

  const type = upstream.headers.get('content-type') ?? '';
  if (!/^(video|image)\//.test(type)) {
    upstream.body?.cancel();
    return new Response('That link is not a video or image.', { status: 415 });
  }
  if (Number(upstream.headers.get('content-length')) > MAX_BYTES) {
    upstream.body?.cancel();
    return new Response('File is over 20 MB.', { status: 413 });
  }

  let seen = 0;
  const cap = new TransformStream({
    transform(chunk, controller) {
      seen += chunk.byteLength;
      if (seen > MAX_BYTES) controller.error(new Error('File is over 20 MB.'));
      else controller.enqueue(chunk);
    },
  });
  return new Response(upstream.body.pipeThrough(cap), {
    headers: { 'content-type': type, 'cache-control': 'public, max-age=3600' },
  });
}
