// Renders scripts/og-image.html to public/og-image.png and the favicon to public/apple-touch-icon.png.
// Needs Playwright: `npx -y playwright install chromium` once, or set CHROME_PATH to a local Chrome.
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });

const og = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await og.goto(new URL('scripts/og-image.html', root).href);
await og.evaluate(() => document.fonts.ready);
await og.screenshot({ path: fileURLToPath(new URL('public/og-image.png', root)) });

// Apple ignores SVG icons and draws its own rounded mask, so give it a full-bleed square.
const icon = await browser.newPage({ viewport: { width: 180, height: 180 } });
const svg = readFileSync(new URL('public/favicon.svg', root), 'utf8').replace('<svg ', '<svg width="150" height="150" ');
await icon.setContent(`<body style="margin:0;background:#1f4a3b;display:grid;place-items:center;height:180px">${svg}</body>`);
await icon.screenshot({ path: fileURLToPath(new URL('public/apple-touch-icon.png', root)) });

await browser.close();
