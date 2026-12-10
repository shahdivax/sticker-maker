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
  progress.value = 0;
  video.value?.pause();
  try {
    const blob = await renderSticker({
      source: props.source, video: video.value,
      start: start.value, end: end.value, size: size.value, framing: framing.value,
      onProgress: (i, n) => (progress.value = i / n),
    });
    emit('result', { blob, size: size.value });
  } finally {
    rendering.value = false;
  }
}
</script>

<template>
  <div class="stage" :class="framing">
    <video v-if="source.kind === 'video'" ref="video" :src="source.url" muted playsinline />
    <img v-else :src="source.url" alt="Your GIF">
  </div>

  <TrimBar
    v-model:start="start" v-model:end="end"
    :duration="source.duration" :max="MAX_LEN" :playhead="source.kind === 'video' ? playhead : null"
  />

  <div class="options">
    <div>
      <span class="label">Framing</span>
      <SegmentedControl v-model="framing" :options="[{ value: 'fill', label: 'Fill' }, { value: 'fit', label: 'Fit' }]" />
      <p class="muted">{{ framing === 'fill' ? 'Crops to a square.' : 'Keeps the whole clip, with see-through edges.' }}</p>
    </div>
    <div>
      <span class="label">Size</span>
      <SegmentedControl v-model="size" :options="[{ value: 512, label: '512 px' }, { value: 320, label: '320 px' }]" />
      <p class="muted">{{ size === 512 ? 'Sharpest. Can go over WhatsApp’s size limit.' : 'Smaller file, more likely to work as a sticker.' }}</p>
    </div>
  </div>

  <button class="btn make" :disabled="rendering" @click="make">
    <span v-if="rendering">Making… {{ Math.round(progress * 100) }}%</span>
    <span v-else>Make sticker</span>
    <i v-if="rendering" class="bar" :style="{ transform: `scaleX(${progress})` }" aria-hidden="true" />
  </button>
</template>

<style scoped>
.stage {
  width: min(100%, 340px); aspect-ratio: 1; margin: 0 auto 20px; border-radius: 22px; overflow: hidden;
  background: repeating-conic-gradient(var(--line) 0 25%, transparent 0 50%) 0 0 / 20px 20px, var(--white);
  box-shadow: 0 0 0 6px var(--white), 0 10px 24px #1f1a3826;
}
.stage video, .stage img { width: 100%; height: 100%; display: block; object-fit: cover; }
.stage.fit video, .stage.fit img { object-fit: contain; }

.options { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin: 22px 0; }
@media (max-width: 440px) { .options { grid-template-columns: 1fr; } }
.label { display: block; margin-bottom: 6px; font-weight: 600; }
.options p { margin: 6px 0 0; }

.make { position: relative; width: 100%; min-height: 56px; font-size: 1.1rem; overflow: hidden; }
.make:disabled { opacity: 1; }
.bar { position: absolute; inset: auto 0 0 0; height: 4px; background: var(--sun); transform-origin: left; }
</style>
