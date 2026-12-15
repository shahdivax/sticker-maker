// Cloudflare Pages Function for GET /api/x. The handler itself lives in api/x.js.
import { GET } from '../../api/x.js';
import { setEnv } from '../../server/env.js';

export function onRequestGet({ request, env }) {
  setEnv(env);
  return GET(request);
}
