<script setup>
import { ref, shallowRef } from 'vue';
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
  <h1>Sticker Maker</h1>
  <SourcePicker @source="onSource" />
  <StickerEditor v-if="source" :key="editorKey" :source="source" @result="result = $event" />
  <StickerResult v-if="result" :blob="result.blob" :size="result.size" />
</template>
