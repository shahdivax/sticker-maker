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

watch(() => props.blob, () => nextTick(() => root.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })), { immediate: true });
</script>

<template>
  <div ref="root" class="result">
    <img :key="url" class="sticker" :src="url" alt="Your sticker">

    <p v-if="tooBig" class="warn">
      {{ kb }} KB is over WhatsApp’s 500 KB limit, so it may arrive as a plain GIF.
      Try {{ size === 512 ? 'the 320 px size or ' : '' }}a shorter clip.
    </p>
    <p v-else class="muted">{{ kb }} KB, {{ size }}×{{ size }} px. Small enough for WhatsApp.</p>

    <div class="actions">
      <button v-if="canShare" class="btn" @click="share">Share to WhatsApp</button>
      <a class="btn" :class="{ quiet: canShare }" :href="url" download="sticker.gif">Download GIF</a>
    </div>
    <p class="muted how">On a phone you can also long-press the sticker, tap Copy, and paste it into a chat.</p>
  </div>
</template>

<style scoped>
.result { text-align: center; }
.sticker {
  width: 240px; height: 240px; display: block; margin: 8px auto 22px; object-fit: contain;
  filter: var(--sticker-edge);
  animation: peel .5s cubic-bezier(.2, 1.4, .4, 1) both;
}
@keyframes peel {
  from { opacity: 0; transform: translateY(14px) rotate(-8deg) scale(.85); }
  to { opacity: 1; transform: rotate(-3deg); }
}
.result p { margin: 0 auto 16px; max-width: 40ch; }
.actions { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; }
.result .how { margin-top: 16px; }
</style>
