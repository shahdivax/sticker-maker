// GET /api/x?url=<x.com post link>  →  XPost (see server/resolve.js), for the X video downloader.
// Only the lookup runs here. The browser downloads the MP4s straight from video.twimg.com, which allows it.
import { resolveXPost } from '../server/resolve.js';

export async function GET(request) {
  try {
    const post = await resolveXPost(new URL(request.url).searchParams.get('url'));
    return Response.json(post, { headers: { 'cache-control': 'public, max-age=300' } });
  } catch (err) {
    const status = err.status ?? 502;
    if (!err.status) console.error("api/x failed:", err?.stack ?? err);
    const error = err.status ? err.message : "Couldn't reach X. Check the link and try again.";
    return Response.json({ error }, { status });
  }
}
