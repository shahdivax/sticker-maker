import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { Readable } from 'node:stream';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { withMeta, staticPageHtml, PAGES as STATIC_PAGES } from './src/site/render.js';

// Serves api/*.js during `npm run dev` with the same Web Request → Response
// handlers that worker.js runs on Cloudflare, so link loading works locally too.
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

// Social cards and canonical links need absolute URLs. Set SITE_URL to override, e.g. for a staging domain.
const SITE_URL = (process.env.SITE_URL || 'https://sticker.divaxshah.com').replace(/\/$/, '');

// Extra pages: the same app, with their own URL, title and description in the HTML so search engines
// and share cards see them. Built as <path>.html, which Cloudflare serves at /<path> (no trailing slash).
const PAGES = [
  {
    path: 'x-video-downloader',
    title: 'X video downloader – save videos from X in HD | peel.',
    description: 'Paste a link to a post on X (Twitter) and download every video or GIF in it, in any quality up to 4K. Free, no account.',
  },
];

const seo = () => ({
  name: 'seo',
  transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', SITE_URL),
  // `npm run dev`: serve the static pages (about, guides…) the same way the build writes them.
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const path = req.url.split(/[?#]/)[0].replace(/^\/+|\/+$/g, '');
      const page = STATIC_PAGES.find((p) => p.path === path);
      if (!page) return next();
      const html = await server.transformIndexHtml(req.url, readFileSync('index.html', 'utf8'));
      res.setHeader('content-type', 'text/html; charset=utf-8');
      res.end(staticPageHtml(html, page, SITE_URL, { dev: true }));
    });
  },
  // Vite writes index.html last, so copy it for each page once the bundle is on disk.
  writeBundle({ dir }) {
    const index = readFileSync(join(dir, 'index.html'), 'utf8');
    for (const page of PAGES) {
      writeFileSync(join(dir, `${page.path}.html`), withMeta(index, { url: `${SITE_URL}/${page.path}`, ...page }, SITE_URL));
    }
    for (const page of STATIC_PAGES) {
      const file = join(dir, `${page.path}.html`);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, staticPageHtml(index, page, SITE_URL));
    }
  },
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n` });
    const urls = ['', ...PAGES.map((p) => p.path), ...STATIC_PAGES.map((p) => p.path)]
      .map((p) => `  <url><loc>${SITE_URL}/${p}</loc></url>`).join('\n');
    this.emitFile({
      type: 'asset', fileName: 'sitemap.xml',
      source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    });
  },
});

export default defineConfig({ plugins: [vue(), vercelApi(), seo()] });
