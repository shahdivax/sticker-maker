# Sticker Maker

Turn a video or GIF into a WhatsApp-ready animated sticker (GIF, up to 4 s, 512 or 320 px). Everything runs in the browser; there is no backend.

## Run locally

```sh
python3 -m http.server 8000
```

Open http://localhost:8000.

## Deploy to Vercel

It is a static site, so no build step or config is needed.

```sh
npx vercel        # preview deploy
npx vercel --prod # production deploy
```

Or push this folder to GitHub and import it at https://vercel.com/new with Framework Preset "Other".

GIF encoding uses [gifenc](https://github.com/mattdesl/gifenc) (MIT), vendored in `vendor/`.
