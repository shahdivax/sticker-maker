// Builds the static pages (about, guides, privacy…) as plain HTML, from the app's own index.html so
// they share its <head>: analytics, fonts, icons and the built stylesheet. No app JavaScript runs on them.
import { FOOTER_COLUMNS, FOOTER_TAGLINE, FOOTER_NOTE, MAKER } from './links.js';
import { PAGES, GUIDES, UPDATED } from './pages.js';

export { PAGES };

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Same drawing as PeelDot.vue: the wordmark's full stop, a pink sticker dot peeling back.
const PEEL_DOT = `<svg class="peel-dot" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="pd-u" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ffc2da"/></linearGradient><filter id="pd-s" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="-1" dy="1.5" stdDeviation="1.4" flood-color="#000" flood-opacity=".35"/></filter></defs><path d="M32 4a28 28 0 0 1 27 21L25 59A28 28 0 0 1 32 4z" fill="#fff"/><path d="M32 9a23 23 0 0 1 22 17L27 53.5A23 23 0 0 1 32 9z" fill="#ff5a9e"/><path d="M59 25 25 59c-2-14 6-26 18-31 6-2.5 11-3.5 16-3z" fill="url(#pd-u)" filter="url(#pd-s)"/></svg>`;

const wordmark = (cls) => `<a class="${cls}" href="/">peel${PEEL_DOT}<span class="sr-only">. home</span></a>`;

export function footerHtml(year = new Date().getFullYear()) {
  const link = (l) => `<li><a href="${l.href}"${l.external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(l.label)}${l.external ? '<span class="sr-only"> (opens in a new tab)</span>' : ''}</a></li>`;
  return `<footer class="site-foot on-mat">
  <div class="site-foot-top">
    <div class="site-foot-brand">${wordmark('site-foot-logo')}<p>${esc(FOOTER_TAGLINE)}</p></div>
    <nav class="site-foot-cols" aria-label="Footer">${FOOTER_COLUMNS.map((c) => `<div><h2>${esc(c.title)}</h2><ul>${c.links.map(link).join('')}</ul></div>`).join('')}</nav>
  </div>
  <div class="site-foot-bottom">
    <span>© ${year} peel. · Made by <a href="${MAKER.site}" target="_blank" rel="noopener noreferrer">${esc(MAKER.name)}</a> · <a href="https://x.com/${MAKER.x}" target="_blank" rel="noopener noreferrer">@${MAKER.x}</a></span>
    <span>${esc(FOOTER_NOTE)}</span>
  </div>
</footer>`;
}

const guideCards = (list) => `<ul class="guide-cards">${list.map((g) => `<li><a href="/${g.path}"><b>${esc(g.heading)}</b><span>${esc(g.lede)}</span><small>${g.minutes} min read</small></a></li>`).join('')}</ul>`;

function bodyHtml(page) {
  if (page.kind === 'guides-index') return guideCards(GUIDES);
  return page.body;
}

function mainHtml(page) {
  const crumbs = page.kind === 'guide'
    ? `<nav class="crumbs" aria-label="Breadcrumb"><a href="/guides">Guides</a><span aria-hidden="true"> / </span><span aria-current="page">${esc(page.heading)}</span></nav>`
    : '';
  const meta = page.kind === 'guide' ? `${page.minutes} min read · Updated ${UPDATED}`
    : page.kind === 'guides-index' ? '' : `Last updated ${UPDATED}`;
  const related = page.kind === 'guide'
    ? `<section class="doc-related on-mat" aria-labelledby="more"><h2 id="more">More guides</h2>${guideCards(GUIDES.filter((g) => g !== page))}</section>`
    : '';
  const cta = page.kind === 'guide' || page.kind === 'guides-index'
    ? `<div class="doc-cta"><p>Ready to make one?</p><a class="btn" href="/">Make a sticker now</a></div>` : '';
  return `<a class="skip-link" href="#main">Skip to content</a>
<div class="doc-page">
  <header class="doc-top on-mat">${wordmark('doc-logo')}<a class="btn doc-top-cta" href="/">Make a sticker</a></header>
  <main id="main" class="doc" tabindex="-1">
    ${crumbs}
    <article class="doc-sheet">
      ${page.eyebrow ? `<p class="eyebrow">${esc(page.eyebrow)}</p>` : ''}
      <h1>${esc(page.heading)}</h1>
      <p class="doc-lede">${esc(page.lede)}</p>
      ${meta ? `<p class="doc-meta">${meta}</p>` : ''}
      <div class="prose">${bodyHtml(page)}</div>
      ${cta}
    </article>
    ${related}
  </main>
  ${footerHtml()}
</div>`;
}

function jsonLd(page, url) {
  const data = page.kind === 'guide'
    ? { '@context': 'https://schema.org', '@type': 'Article', headline: page.heading, description: page.description, url, dateModified: '2026-12-15', author: { '@type': 'Person', name: MAKER.name, url: MAKER.site }, publisher: { '@type': 'Organization', name: 'peel.' } }
    : { '@context': 'https://schema.org', '@type': 'WebPage', name: page.heading, description: page.description, url };
  return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
}

// Swap the page's own title, description, canonical URL and share tags into index.html's <head>.
export function withMeta(html, { url, title, description }, siteUrl) {
  const t = esc(title);
  const d = esc(description);
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${t}</title>`)
    .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g, `$1${d}"`)
    .replace(/(<meta (?:property|name)="(?:og:title|twitter:title)" content=")[^"]*"/g, `$1${t}"`)
    .replace(`<link rel="canonical" href="${siteUrl}/">`, `<link rel="canonical" href="${url}">`)
    .replace(`<meta property="og:url" content="${siteUrl}/">`, `<meta property="og:url" content="${url}">`);
}

// dev: index.html straight from Vite's dev server, where styles come from a module script.
export function staticPageHtml(indexHtml, page, siteUrl, { dev = false } = {}) {
  const url = `${siteUrl}/${page.path}`;
  let html = withMeta(indexHtml, { url, title: page.title, description: page.description }, siteUrl)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, jsonLd(page, url))
    .replace('<div id="app"></div>', mainHtml(page));
  if (dev) return html.replace(/<script type="module" src="\/src\/main\.js"><\/script>/, '<script type="module" src="/src/site/styles.js"></script>');
  // Built page: keep the stylesheet, drop the app's JavaScript.
  html = html.replace(/<script type="module" crossorigin src="\/assets\/[^"]+"><\/script>\s*/g, '').replace(/<link rel="modulepreload"[^>]*>\s*/g, '');
  if (/src="\/assets\/[^"]+\.js"/.test(html)) throw new Error(`static page ${page.path} still loads app JS`);
  return html;
}
