<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import SegmentedControl from './SegmentedControl.vue';
import { renderSticker, MAX_LEN } from '../lib/render.js';

const props = defineProps({ source: { type: Object, required: true } });
const emit = defineEmits(['result']);

const video = ref(null);
const start = ref(0);
const len = ref(Math.min(3, props.source.duration));
const framing = ref('fill');
const size = ref(512);
const progress = ref('');
const rendering = ref(false);

const maxLen = Math.min(MAX_LEN, props.source.duration);
const end = computed(() => Math.min(start.value + len.value, props.source.duration));

// Loop the video preview inside the selected range.
let raf;
function loopPreview() {
  const v = video.value;
  if (v && !rendering.value) {
    if (v.currentTime >= end.value || v.currentTime < start.value - 0.05) v.currentTime = start.value;
    if (v.paused) v.play().catch(() => {});
  }
  raf = requestAnimationFrame(loopPreview);
}
onMounted(loopPreview);
onUnmounted(() => cancelAnimationFrame(raf));
watch(start, (t) => { if (video.value) video.value.currentTime = t; });

async function make() {
  rendering.value = true;
  video.value?.pause();
  try {
    const blob = await renderSticker({
      source: props.source, video: video.value,
      start: start.value, end: end.value, size: size.value, framing: framing.value,
      onProgress: (i, n) => (progress.value = `Rendering ${i}/${n}…`),
    });
    emit('result', { blob, size: size.value });
  } finally {
    rendering.value = false;
    progress.value = '';
  }
}
</script>

<template>
  <section>
    <video v-if="source.kind === 'video'" ref="video" class="preview" :src="source.url" muted playsinline />
    <img v-else class="preview" :src="source.url" alt="">

    <label>Start: <b>{{ start.toFixed(2) }}</b>s</label>
    <input v-model.number="start" type="range" min="0" :max="Math.max(0, source.duration - 0.1)" step="0.05">
    <label>Length: <b>{{ (end - start).toFixed(2) }}</b>s (max {{ MAX_LEN }})</label>
    <input v-model.number="len" type="range" min="0.3" :max="maxLen" step="0.05">

    <label>Framing</label>
    <SegmentedControl v-model="framing" :options="[{ value: 'fill', label: 'Fill (crop)' }, { value: 'fit', label: 'Fit (transparent)' }]" />
    <label>Resolution</label>
    <SegmentedControl v-model="size" :options="[{ value: 512, label: 'Standard 512px' }, { value: 320, label: 'Compact 320px' }]" />

    <div class="row actions">
      <button :disabled="rendering" @click="make">Make a sticker</button>
      <span class="muted">{{ progress }}</span>
    </div>
  </section>
</template>

<style scoped>
.preview { width: 100%; max-height: 50vh; border-radius: 8px; background: #000; display: block; margin-bottom: 10px; object-fit: contain; }
label { display: block; margin: 8px 0 2px; font-size: .9rem; }
input[type=range] { width: 100%; }
.actions { margin-top: 14px; }
</style>
