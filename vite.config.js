import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { Readable } from 'node:stream';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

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

// Extra pages: the same app, with their own URL, title and description in the HTML so search engines
// and share cards see them. Built as <path>/index.html, which Vercel serves at /<path> with no rewrites.
const PAGES = [
  {
    path: 'x-video-downloader',
    title: 'X video downloader – save videos from X in HD | peel.',
    description: 'Paste a link to a post on X (Twitter) and download every video or GIF in it, in any quality up to 4K. Free, no account.',
  },
];

const escapeAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function pageHtml(html, page) {
  const url = `${SITE_URL}/${page.path}`;
  const title = escapeAttr(page.title);
  const description = escapeAttr(page.description);
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g, `$1${description}"`)
    .replace(/(<meta (?:property|name)="(?:og:title|twitter:title)" content=")[^"]*"/g, `$1${title}"`)
    .replace(`<link rel="canonical" href="${SITE_URL}/">`, `<link rel="canonical" href="${url}">`)
    .replace(`<meta property="og:url" content="${SITE_URL}/">`, `<meta property="og:url" content="${url}">`);
}

const seo = () => ({
  name: 'seo',
  transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', SITE_URL),
  // Vite writes index.html last, so copy it for each page once the bundle is on disk.
  writeBundle({ dir }) {
    const index = readFileSync(join(dir, 'index.html'), 'utf8');
    for (const page of PAGES) {
      mkdirSync(join(dir, page.path), { recursive: true });
      writeFileSync(join(dir, page.path, 'index.html'), pageHtml(index, page));
    }
  },
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n` });
    const urls = ['', ...PAGES.map((p) => p.path)].map((p) => `  <url><loc>${SITE_URL}/${p}</loc></url>`).join('\n');
    this.emitFile({
      type: 'asset', fileName: 'sitemap.xml',
      source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    });
  },
});

export default defineConfig({ plugins: [vue(), vercelApi(), seo()] });
