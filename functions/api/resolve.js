// Cloudflare Pages Function for GET /api/resolve. The handler itself lives in api/resolve.js.
import { GET } from '../../api/resolve.js';
import { setEnv } from '../../server/env.js';

export function onRequestGet({ request, env }) {
  setEnv(env);
  return GET(request);
}
