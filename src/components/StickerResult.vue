<script setup>
import { computed, watch, onUnmounted, ref, nextTick } from 'vue';
import { STICKER_LIMIT } from '../lib/render.js';

const props = defineProps({ blob: { type: Blob, required: true }, size: { type: Number, required: true } });
const root = ref(null);

const url = computed(() => URL.createObjectURL(props.blob));
watch(url, (_, old) => URL.revokeObjectURL(old));
onUnmounted(() => URL.revokeObjectURL(url.value));

const kb = computed(() => Math.round(props.blob.size / 1000));
const tooBig = computed(() => props.blob.size > STICKER_LIMIT);

const file = computed(() => new File([props.blob], 'sticker.gif', { type: 'image/gif' }));
const canShare = computed(() => !!navigator.canShare?.({ files: [file.value] }));
const share = () => navigator.share({ files: [file.value] }).catch(() => {});

watch(() => props.blob, () => nextTick(() => root.value?.scrollIntoView({ behavior: 'smooth' })), { immediate: true });
</script>

<template>
  <section ref="root">
    <img class="sticker" :src="url" alt="Your sticker">
    <p v-if="tooBig" class="warn center">
      {{ kb }} KB: likely too big for WhatsApp to treat as a sticker.
      Try {{ size === 512 ? 'Compact or ' : '' }}a shorter clip.
    </p>
    <p v-else class="muted center">{{ kb }} KB · {{ size }}×{{ size }}</p>
    <div class="row center">
      <button v-if="canShare" @click="share">Share to WhatsApp…</button>
      <a :href="url" download="sticker.gif"><button class="secondary">Download GIF</button></a>
    </div>
    <p class="muted">On your phone: long-press the sticker → Copy, then paste into a WhatsApp chat and send it as a custom sticker. Or use Share / Download.</p>
  </section>
</template>

<style scoped>
.sticker { width: 256px; height: 256px; display: block; margin: 0 auto 10px; border-radius: 8px;
  background: repeating-conic-gradient(#8884 0 25%, transparent 0 50%) 0 0 / 16px 16px; }
.center { text-align: center; justify-content: center; }
</style>
