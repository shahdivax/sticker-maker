<script setup>
import { computed, watch, onUnmounted } from 'vue';
import { STICKER_LIMIT } from '../lib/render.js';
import CoffeeLink from './CoffeeLink.vue';

const props = defineProps({ blob: { type: Blob, required: true }, size: { type: Number, required: true } });
defineEmits(['restart']);

const url = computed(() => URL.createObjectURL(props.blob));
watch(url, (_, old) => URL.revokeObjectURL(old));
onUnmounted(() => URL.revokeObjectURL(url.value));

const kb = computed(() => Math.round(props.blob.size / 1000));
const tooBig = computed(() => props.blob.size > STICKER_LIMIT);

const file = computed(() => new File([props.blob], 'sticker.gif', { type: 'image/gif' }));
const canShare = computed(() => !!navigator.canShare?.({ files: [file.value] }));
const share = () => navigator.share({ files: [file.value] }).catch(() => {});
</script>

<template>
  <div class="result">
    <div class="peel-zone">
      <img :key="url" class="sticker" :src="url" :alt="`Your animated sticker, ${size} by ${size} pixels`">
    </div>

    <div class="side">
      <p class="size" :class="tooBig ? 'big' : 'ok'">
        <b>{{ kb }} KB</b>
        <span v-if="tooBig">Over WhatsApp’s 500 KB limit, so it may arrive as a plain GIF. Try {{ size === 512 ? '320 px or ' : '' }}a shorter clip.</span>
        <span v-else>Small enough to send as a sticker.</span>
      </p>

      <div class="actions">
        <button v-if="canShare" class="btn" type="button" @click="share">Share to WhatsApp</button>
        <a class="btn" :class="{ ghost: canShare }" :href="url" download="sticker.gif">Download GIF</a>
      </div>

      <ol class="how">
        <li>Press and hold the sticker, then tap <b>Copy</b>.</li>
        <li>Open a WhatsApp chat and paste it into the message box.</li>
        <li>Send it. Tap it in the chat to save it to your stickers.</li>
      </ol>

      <button class="btn ghost again" type="button" @click="$emit('restart')">
        <span aria-hidden="true">✂</span> Make another sticker
      </button>

      <CoffeeLink variant="result" />
    </div>
  </div>
</template>

<style scoped>
.result { display: grid; gap: 22px; }

.peel-zone {
  display: grid; place-items: center; padding: 18px; border-radius: 20px;
  background: repeating-conic-gradient(#e7e0cf 0 25%, var(--paper) 0 50%) 0 0 / 20px 20px;
}
.sticker {
  width: min(220px, 60vw); aspect-ratio: 1; display: block; object-fit: contain;
  /* the die-cut white border follows the sticker's shape, including see-through edges */
  filter: drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff)
    drop-shadow(0 10px 14px #00000040);
  -webkit-touch-callout: default; /* keep long-press → Copy on iOS */
  animation: peel 520ms cubic-bezier(.2, 1.3, .4, 1) both;
}
@keyframes peel {
  from { opacity: 0; transform: translateY(18px) rotate(-10deg) scale(.9); }
  to { opacity: 1; transform: rotate(-3deg); }
}

.size { display: grid; gap: 2px; margin: 0 0 16px; padding: 12px 14px; border-radius: 14px; border: 2px solid; }
.size b { font-size: 1.2rem; font-weight: 800; }
.size.ok { background: #dff5e6; border-color: #1f7a45; color: #124a2a; }
.size.big { background: #fff1c2; border-color: var(--warn); color: #5c3600; }

.actions { display: flex; flex-wrap: wrap; gap: 10px; }
.actions .btn { flex: 1 1 auto; }

.how { margin: 18px 0 0; padding-left: 1.3em; color: var(--muted); }
.how li { margin-bottom: 4px; padding-left: 4px; }
.how li::marker { color: var(--ink); font-weight: 800; }
.how b { color: var(--ink); }

.again { width: 100%; margin-top: 20px; gap: 8px; }
</style>
