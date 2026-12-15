// Cloudflare Worker entry. Only /api/* runs this code (see run_worker_first in wrangler.toml);
// every other path is a static file from dist/, served by Cloudflare for free without invoking the Worker.
import { GET as resolve } from './api/resolve.js';
import { GET as media } from './api/media.js';
import { GET as x } from './api/x.js';
import { setEnv } from './server/env.js';

const API = { '/api/resolve': resolve, '/api/media': media, '/api/x': x };

export default {
  async fetch(request, env) {
    const handler = API[new URL(request.url).pathname];
    if (!handler) return env.ASSETS.fetch(request);
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
    setEnv(env);
    return handler(request);
  },
};
