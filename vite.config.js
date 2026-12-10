import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { Readable } from 'node:stream';

// Serves api/*.js during `npm run dev` with the same Web Request → Response
// handlers Vercel runs in production, so link loading works locally too.
const vercelApi = () => ({
  name: 'vercel-api',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const name = req.url.match(/^\/api\/([\w-]+)(?:\?|$)/)?.[1];
      if (!name) return next();
      try {
        const mod = await server.ssrLoadModule(`/api/${name}.js`);
        const handler = mod[req.method];
        if (!handler) { res.statusCode = 405; return res.end(); }
        const response = await handler(new Request(new URL(req.url, 'http://localhost'), { method: req.method }));
        res.statusCode = response.status;
        response.headers.forEach((v, k) => res.setHeader(k, v));
        if (response.body) Readable.fromWeb(response.body).on('error', () => res.destroy()).pipe(res);
        else res.end();
      } catch (err) {
        next(err);
      }
    });
  },
});

// Social cards and canonical links need absolute URLs. Set SITE_URL for a custom domain;
// on Vercel the production domain is filled in automatically.
const SITE_URL = (process.env.SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
  || 'http://localhost:5173').replace(/\/$/, '');

const seo = () => ({
  name: 'seo',
  transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', SITE_URL),
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n` });
    this.emitFile({
      type: 'asset', fileName: 'sitemap.xml',
      source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${SITE_URL}/</loc></url>\n</urlset>\n`,
    });
  },
});

export default defineConfig({ plugins: [vue(), vercelApi(), seo()] });
