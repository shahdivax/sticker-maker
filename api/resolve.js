// GET /api/resolve?url=<any link>  →  { media: Media[] }  (see server/resolve.js)
import { resolveMedia } from '../server/resolve.js';

export async function GET(request) {
  try {
    const media = await resolveMedia(new URL(request.url).searchParams.get('url'));
    return Response.json({ media }, { headers: { 'cache-control': 'public, max-age=300' } });
  } catch (err) {
    const status = err.status ?? 502;
    const error = err.status ? err.message : "Couldn't reach that site. Check the link and try again.";
    return Response.json({ error }, { status });
  }
}
