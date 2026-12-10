import { GIFEncoder, quantize, applyPalette } from './vendor/gifenc.esm.js';

const MAX_LEN = 4;          // seconds, WhatsApp-style limit
const MAX_BYTES = 20e6;     // input size limit
const STICKER_LIMIT = 500e3; // WhatsApp drops animated stickers above ~500 KB
const FPS = { 512: 15, 320: 12 };

const $ = (id) => document.getElementById(id);
const video = $('video'), gifPreview = $('gifPreview');

// Source shape: { kind: 'video', duration, width, height }  (frames come from <video>)
//            or { kind: 'gif', duration, width, height, frames: [{ t, bitmap }] }
let source = null;
let outUrl = null;

// ---------- loading ----------

$('file').addEventListener('change', (e) => e.target.files[0] && load(e.target.files[0]));
$('fetch').addEventListener('click', async () => {
  const url = $('url').value.trim();
  if (!url) return;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    await load(await res.blob());
  } catch (err) {
    showError(`Couldn't fetch that link (${err.message}). Many sites block direct downloads; save the file and upload it instead.`);
  }
});

async function load(blob) {
  showError('');
  if (blob.size > MAX_BYTES) return showError('File is over 20 MB.');
  const isGif = blob.type === 'image/gif' || (await sniffGif(blob));
  try {
    source = isGif ? await loadGif(blob) : await loadVideo(blob);
  } catch (err) {
    return showError(err.message);
  }
  video.hidden = isGif;
  gifPreview.hidden = !isGif;
  const len = Math.min(3, source.duration);
  $('start').max = Math.max(0, source.duration - 0.1);
  $('start').value = 0;
  $('len').max = Math.min(MAX_LEN, source.duration);
  $('len').value = len;
  updateLabels();
  $('editor').hidden = false;
  $('result').hidden = true;
  if (!isGif) video.play().catch(() => {});
}

async function sniffGif(blob) {
  const head = new Uint8Array(await blob.slice(0, 3).arrayBuffer());
  return String.fromCharCode(...head) === 'GIF';
}

function loadVideo(blob) {
  return new Promise((resolve, reject) => {
    video.onloadedmetadata = () => resolve({
      kind: 'video', duration: video.duration, width: video.videoWidth, height: video.videoHeight,
    });
    video.onerror = () => reject(new Error("This browser can't play that video format."));
    video.src = URL.createObjectURL(blob);
  });
}

async function loadGif(blob) {
  if (!('ImageDecoder' in window)) throw new Error('GIF input needs Chrome, Edge or a recent Firefox/Safari. Video files work everywhere.');
  const decoder = new ImageDecoder({ data: await blob.arrayBuffer(), type: 'image/gif' });
  await decoder.tracks.ready;
  await decoder.completed;
  const count = decoder.tracks.selectedTrack.frameCount;
  const frames = [];
  let t = 0;
  for (let i = 0; i < count; i++) {
    const { image } = await decoder.decode({ frameIndex: i });
    frames.push({ t, bitmap: await createImageBitmap(image) });
    t += (image.duration || 100_000) / 1e6; // microseconds → seconds; 100ms if unset
    image.close();
  }
  decoder.close();
  gifPreview.src = URL.createObjectURL(blob);
  const { width, height } = frames[0].bitmap;
  return { kind: 'gif', duration: t, width, height, frames };
}

function showError(msg) {
  $('loadMsg').textContent = msg;
  $('loadMsg').hidden = !msg;
}

// ---------- trimming ----------

const sel = () => {
  const start = +$('start').value;
  return { start, end: Math.min(start + +$('len').value, source.duration) };
};

function updateLabels() {
  const { start, end } = sel();
  $('startOut').textContent = start.toFixed(2);
  $('lenOut').textContent = (end - start).toFixed(2);
}

for (const id of ['start', 'len']) {
  $(id).addEventListener('input', () => {
    updateLabels();
    if (source?.kind === 'video') video.currentTime = sel().start;
  });
}

// Loop the preview inside the selected range.
let rendering = false;
(function loopPreview() {
  if (source?.kind === 'video' && !rendering) {
    const { start, end } = sel();
    if (video.currentTime >= end || video.currentTime < start - 0.05) video.currentTime = start;
    if (video.paused) video.play().catch(() => {});
  }
  requestAnimationFrame(loopPreview);
})();

// ---------- rendering ----------

function seek(t) {
  return new Promise((resolve) => {
    video.addEventListener('seeked', resolve, { once: true });
    video.currentTime = t;
  });
}

async function frameAt(t) {
  if (source.kind === 'video') {
    await seek(t);
    return video;
  }
  const { frames } = source;
  let i = frames.length - 1;
  while (i > 0 && frames[i].t > t) i--;
  return frames[i].bitmap;
}

function draw(ctx, img, size, framing) {
  const { width: w, height: h } = source;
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

$('make').addEventListener('click', async () => {
  const size = +document.querySelector('input[name=size]:checked').value;
  const framing = document.querySelector('input[name=framing]:checked').value;
  const fps = FPS[size];
  const { start, end } = sel();
  const count = Math.max(1, Math.round((end - start) * fps));
  const transparent = framing === 'fit';

  const canvas = new OffscreenCanvas(size, size);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const gif = GIFEncoder();

  rendering = true;
  video.pause();
  $('make').disabled = true;
  try {
    for (let i = 0; i < count; i++) {
      $('progress').textContent = `Rendering ${i + 1}/${count}…`;
      draw(ctx, await frameAt(start + i / fps), size, framing);
      const { data } = ctx.getImageData(0, 0, size, size);
      const format = transparent ? 'rgba4444' : 'rgb565';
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
    showResult(new Blob([gif.bytes()], { type: 'image/gif' }), size);
  } finally {
    rendering = false;
    $('make').disabled = false;
    $('progress').textContent = '';
  }
});

function showResult(blob, size) {
  if (outUrl) URL.revokeObjectURL(outUrl);
  outUrl = URL.createObjectURL(blob);
  $('out').src = outUrl;
  $('download').href = outUrl;

  const kb = Math.round(blob.size / 1000);
  const tooBig = blob.size > STICKER_LIMIT;
  $('sizeMsg').className = tooBig ? 'warn' : 'muted';
  $('sizeMsg').textContent = tooBig
    ? `${kb} KB: likely too big for WhatsApp to treat as a sticker. Try ${size === 512 ? 'Compact or ' : ''}a shorter clip.`
    : `${kb} KB · ${size}×${size}`;

  const file = new File([blob], 'sticker.gif', { type: 'image/gif' });
  const canShare = navigator.canShare?.({ files: [file] });
  $('share').hidden = !canShare;
  $('share').onclick = () => navigator.share({ files: [file] }).catch(() => {});

  $('result').hidden = false;
  $('result').scrollIntoView({ behavior: 'smooth' });
}
