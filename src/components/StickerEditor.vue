<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue';
import SegmentedControl from './SegmentedControl.vue';
import TrimBar from './TrimBar.vue';
import { renderSticker, MAX_LEN } from '../lib/render.js';

const props = defineProps({ source: { type: Object, required: true } });
const emit = defineEmits(['result']);

const video = ref(null);
const start = ref(0);
const end = ref(Math.min(3, props.source.duration));
const framing = ref('fill');
const size = ref(512);
const progress = ref(0);      // 0..1 while rendering
const rendering = ref(false);
const error = ref('');
const playhead = ref(null);

// Loop the video preview inside the selected range.
let raf;
function loopPreview() {
  const v = video.value;
  if (v && !rendering.value) {
    if (v.currentTime >= end.value || v.currentTime < start.value - 0.05) v.currentTime = start.value;
    if (v.paused) v.play().catch(() => {});
    playhead.value = v.currentTime;
  }
  raf = requestAnimationFrame(loopPreview);
}
onMounted(loopPreview);
onUnmounted(() => cancelAnimationFrame(raf));
watch(start, (t) => { if (video.value) video.value.currentTime = t; });

async function make() {
  rendering.value = true;
  error.value = '';
  progress.value = 0;
  video.value?.pause();
  try {
    const blob = await renderSticker({
      source: props.source, video: video.value,
      start: start.value, end: end.value, size: size.value, framing: framing.value,
      onProgress: (i, n) => (progress.value = i / n),
    });
    emit('result', { blob, size: size.value });
  } catch (err) {
    error.value = `Couldn't make the sticker: ${err.message}`;
  } finally {
    rendering.value = false;
  }
}
</script>

<template>
  <div class="stage-wrap">
    <div class="stage" :class="framing">
      <video
        v-if="source.kind === 'video'" ref="video" :src="source.url" muted playsinline
        aria-label="Preview of the part you're keeping"
      />
      <img v-else :src="source.url" alt="Preview of your GIF">
    </div>
  </div>

  <TrimBar
    v-model:start="start" v-model:end="end"
    :duration="source.duration" :max="MAX_LEN" :playhead="source.kind === 'video' ? playhead : null"
  />

  <div class="options">
    <div class="opt">
      <span class="label" aria-hidden="true">Framing</span>
      <SegmentedControl v-model="framing" label="Framing" :options="[{ value: 'fill', label: 'Fill' }, { value: 'fit', label: 'Fit' }]" />
      <p class="muted">{{ framing === 'fill' ? 'Crops to a square.' : 'Shows the whole clip, with see-through edges.' }}</p>
    </div>
    <div class="opt">
      <span class="label" aria-hidden="true">Size</span>
      <SegmentedControl v-model="size" label="Size" :options="[{ value: 512, label: '512 px' }, { value: 320, label: '320 px' }]" />
      <p class="muted">{{ size === 512 ? 'Sharpest. Bigger file.' : 'Smaller file, more likely to work as a sticker.' }}</p>
    </div>
  </div>

  <button class="btn make" :disabled="rendering" :aria-busy="rendering" @click="make">
    <span v-if="rendering">Making your sticker… {{ Math.round(progress * 100) }}%</span>
    <span v-else>Make sticker</span>
    <i v-if="rendering" class="bar" :style="{ transform: `scaleX(${progress})` }" aria-hidden="true" />
  </button>
  <p v-if="error" class="err" role="alert">{{ error }}</p>
</template>

<style scoped>
.stage-wrap { display: grid; place-items: center; padding: 8px 0 24px; }
.stage {
  width: min(100%, 320px); aspect-ratio: 1; border-radius: 22px; overflow: hidden; rotate: -1.5deg;
  /* checkerboard = transparent areas in Fit mode */
  background: repeating-conic-gradient(#e7e0cf 0 25%, var(--paper) 0 50%) 0 0 / 20px 20px;
  box-shadow: var(--shadow-sticker);
}
.stage video, .stage img { width: 100%; height: 100%; display: block; object-fit: cover; }
.stage.fit video, .stage.fit img { object-fit: contain; }

.options { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 18px 24px; margin: 26px 0 24px; }
.label { display: block; margin-bottom: 8px; font-weight: 700; }
.opt p { margin: 8px 0 0; }

.make { position: relative; width: 100%; min-height: 58px; font-size: 1.1rem; overflow: hidden; }
.make:disabled { background: var(--paper-2); color: var(--ink); border-color: var(--ink); }
.bar { position: absolute; inset: auto 0 0 0; height: 6px; background: var(--pink); transform-origin: left; transition: transform 120ms linear; }
.err { margin: 12px 0 0; }
</style>
