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

## Deploy to Vercel

Vercel detects Vite, so no config is needed.

```sh
npx vercel        # preview deploy
npx vercel --prod # production deploy
```

Or push to GitHub and import the repo at https://vercel.com/new.
