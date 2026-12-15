// Cloudflare Pages Function for GET /api/media. The handler itself lives in api/media.js.
import { GET } from '../../api/media.js';
import { setEnv } from '../../server/env.js';

export function onRequestGet({ request, env }) {
  setEnv(env);
  return GET(request);
}
