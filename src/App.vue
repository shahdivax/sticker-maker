<script setup>
import { ref, shallowRef } from 'vue';
import Step from './components/Step.vue';
import SourcePicker from './components/SourcePicker.vue';
import StickerEditor from './components/StickerEditor.vue';
import StickerResult from './components/StickerResult.vue';

const source = shallowRef(null);  // see lib/source.js for the shape
const result = shallowRef(null);  // { blob, size }
const editorKey = ref(0);         // remount the editor per source so its state resets

function onSource(s) {
  source.value = s;
  result.value = null;
  editorKey.value++;
}
</script>

<template>
  <header>
    <h1>Sticker<br>Maker</h1>
    <p>Turn a clip or GIF into an animated WhatsApp sticker. It all happens on your phone or computer.</p>
  </header>

  <Step :n="1" title="Pick a clip">
    <SourcePicker @source="onSource" />
  </Step>
  <Step v-if="source" :n="2" title="Trim and frame">
    <StickerEditor :key="editorKey" :source="source" @result="result = $event" />
  </Step>
  <Step v-if="result" :n="3" title="Your sticker">
    <StickerResult :blob="result.blob" :size="result.size" />
  </Step>
</template>

<style scoped>
header { margin-bottom: 28px; }
h1 {
  display: inline-block; margin: 0 0 14px; transform: rotate(-3deg); transform-origin: left bottom;
  font-size: clamp(3rem, 14vw, 4.6rem); line-height: .9; font-weight: 800; letter-spacing: -.03em;
  font-stretch: 82%;
  color: var(--grape);
  -webkit-text-stroke: 10px var(--white); paint-order: stroke fill;
  filter: drop-shadow(0 6px 10px #1f1a3826);
}
header p { margin: 0; max-width: 34ch; font-size: 1.05rem; color: var(--muted); }
</style>
