# Sticker Maker

Turn a video or GIF into a WhatsApp-ready animated sticker (GIF, up to 4 s, 512 or 320 px). Stickers are made in the browser. Two small functions in `api/` fetch clips from links.

Built with Vue 3 and Vite.

## Develop

```sh
npm install
npm run dev
```

## Layout

- `src/components/` holds the UI: `SourcePicker`, `StickerEditor`, `StickerResult`, `SegmentedControl`.
- `src/lib/source.js` turns a file into a source the editor can trim (video metadata, or decoded GIF frames).
- `src/lib/render.js` draws the frames and encodes the GIF with [gifenc](https://github.com/mattdesl/gifenc).

UI work stays in `components/`. The `lib/` files have no Vue in them.

## Loading from links

Pasted links go through two small Vercel functions in `api/`. `npm run dev` serves them too.

- `GET /api/resolve?url=…` finds the video or GIF behind a link. The logic is in `server/resolve.js`:
  - x.com and twitter.com posts are looked up through the public fxtwitter API. A post with several clips shows a picker, unless the link ends in `/photo/N` or `/video/N`.
  - Direct file links, and pages that list their media in `<meta>` tags, work as-is. Giphy and Tenor are two such sites.
  - YouTube, Instagram, TikTok and Reddit need a [cobalt](https://github.com/imputnet/cobalt) server. Set `COBALT_API_URL` to its address, and `COBALT_API_KEY` if it needs one.
- `GET /api/media?url=…` streams a file when its host blocks direct browser downloads. It refuses private addresses, anything that isn't video or image, and files over 20 MB.

## X video downloader (`/x-video-downloader`)

- `GET /api/x?url=…` looks up a post on X through fxtwitter. It returns every video and GIF in the post, plus any in a post it quotes, each with all its MP4 qualities and their real file sizes.
- The browser downloads the MP4 itself, straight from `video.twimg.com`, so videos never pass through the server. That host allows cross-site downloads, but only with no `Referer` header, so those fetches use `referrerPolicy: 'no-referrer'`.
- The build writes `dist/x-video-downloader/index.html`, a copy of the app with that page's own title, description and share tags (see `PAGES` in `vite.config.js`). Vercel serves it at `/x-video-downloader` with no rewrites.

## Deploy (Cloudflare)

The site runs as a Cloudflare Worker named `sticker-maker`, connected to this GitHub repo. Every push to `master` builds (`npm run build`) and deploys (`npx wrangler deploy`) automatically.

- `wrangler.toml` serves `dist/` as static files. Only `/api/*` runs `worker.js`, so only API calls count toward the free plan's 100,000 requests a day.
- `worker.js` routes `/api/resolve`, `/api/media` and `/api/x` to the handlers in `api/`. `npm run dev` runs the same handlers locally.
- `SITE_URL` (default `https://sticker.divaxshah.com`) sets the canonical and share-card URLs at build time.
