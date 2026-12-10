// Turns a user file/blob into a Source the editor can trim and render.
//
// Source = { kind: 'video', url, duration, width, height }
//        | { kind: 'gif',   url, duration, width, height, frames: [{ t, bitmap }] }
// Video frames are read from a <video> element at render time; GIF frames are decoded up front.

export const MAX_BYTES = 20e6;

export async function loadSource(blob) {
  if (blob.size > MAX_BYTES) throw new Error('File is over 20 MB.');
  if (/^(text|application\/json)/.test(blob.type)) throw new Error("That's a web page, not a video or GIF.");
  return (await isGif(blob)) ? loadGif(blob) : loadVideo(blob);
}

async function isGif(blob) {
  if (blob.type === 'image/gif') return true;
  const head = new Uint8Array(await blob.slice(0, 3).arrayBuffer());
  return String.fromCharCode(...head) === 'GIF';
}

function loadVideo(blob) {
  const url = URL.createObjectURL(blob);
  const probe = document.createElement('video');
  return new Promise((resolve, reject) => {
    probe.onloadedmetadata = () => resolve({
      kind: 'video', url, duration: probe.duration, width: probe.videoWidth, height: probe.videoHeight,
    });
    probe.onerror = () => reject(new Error("This browser can't play that video format."));
    probe.src = url;
  });
}

async function loadGif(blob) {
  if (!('ImageDecoder' in window)) {
    throw new Error('GIF input needs Chrome, Edge or a recent Firefox/Safari. Video files work everywhere.');
  }
  const decoder = new ImageDecoder({ data: await blob.arrayBuffer(), type: 'image/gif' });
  await decoder.tracks.ready;
  await decoder.completed;
  const count = decoder.tracks.selectedTrack.frameCount;
  const frames = [];
  let t = 0;
  for (let i = 0; i < count; i++) {
    const { image } = await decoder.decode({ frameIndex: i });
    frames.push({ t, bitmap: await createImageBitmap(image) });
    t += (image.duration || 100_000) / 1e6; // microseconds → seconds; 100 ms if unset
    image.close();
  }
  decoder.close();
  const { width, height } = frames[0].bitmap;
  return { kind: 'gif', url: URL.createObjectURL(blob), duration: t, width, height, frames };
}
