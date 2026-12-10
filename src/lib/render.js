import { GIFEncoder, quantize, applyPalette } from 'gifenc';

export const MAX_LEN = 4;            // seconds
export const STICKER_LIMIT = 500e3;  // WhatsApp sends bigger animated files as plain GIFs
const FPS = { 512: 15, 320: 12 };

// Renders source[start, end) into a square animated GIF.
// `video` is the <video> element showing a video source (unused for GIFs).
export async function renderSticker({ source, video, start, end, size, framing, onProgress }) {
  const fps = FPS[size];
  const count = Math.max(1, Math.round((end - start) * fps));
  const transparent = framing === 'fit';
  const format = transparent ? 'rgba4444' : 'rgb565';

  const ctx = new OffscreenCanvas(size, size).getContext('2d', { willReadFrequently: true });
  const gif = GIFEncoder();

  for (let i = 0; i < count; i++) {
    onProgress?.(i + 1, count);
    draw(ctx, source, await frameAt(source, video, start + i / fps), size, framing);
    const { data } = ctx.getImageData(0, 0, size, size);
    const palette = quantize(data, 256, { format, oneBitAlpha: transparent });
    const index = applyPalette(data, palette, format);
    const ti = transparent ? palette.findIndex((c) => c[3] === 0) : -1;
    gif.writeFrame(index, size, size, {
      palette,
      delay: 1000 / fps,
      transparent: ti >= 0,
      transparentIndex: Math.max(ti, 0),
      dispose: transparent ? 2 : -1, // clear between frames so transparent areas don't smear
    });
  }
  gif.finish();
  return new Blob([gif.bytes()], { type: 'image/gif' });
}

async function frameAt(source, video, t) {
  if (source.kind === 'video') {
    await new Promise((resolve) => {
      video.addEventListener('seeked', resolve, { once: true });
      video.currentTime = t;
    });
    return video;
  }
  const { frames } = source;
  let i = frames.length - 1;
  while (i > 0 && frames[i].t > t) i--;
  return frames[i].bitmap;
}

function draw(ctx, { width: w, height: h }, img, size, framing) {
  ctx.clearRect(0, 0, size, size);
  if (framing === 'fill') {
    const s = Math.min(w, h); // centre square crop
    ctx.drawImage(img, (w - s) / 2, (h - s) / 2, s, s, 0, 0, size, size);
  } else {
    const k = size / Math.max(w, h);
    const dw = w * k, dh = h * k;
    ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);
  }
}
