<script setup>
import { ref } from 'vue';
import { loadSource } from '../lib/source.js';
import { resolveLink, linkedIndex, downloadMedia } from '../lib/link.js';

const emit = defineEmits(['source']);
const link = ref('');
const error = ref('');
const busy = ref('');        // what's happening right now, shown to the user; '' when idle
const choices = ref([]);     // media found at a link that holds several clips
const dragging = ref(false);
const fileInput = ref(null);

async function run(label, task) {
  error.value = '';
  busy.value = label;
  try {
    await task();
  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = '';
  }
}

const useBlob = async (blob) => {
  busy.value = 'Reading the clip…';
  emit('source', await loadSource(blob));
};

function onFiles(files) {
  const file = files?.[0];
  if (file) run('Reading the clip…', () => useBlob(file));
  if (fileInput.value) fileInput.value.value = ''; // let the same file be picked again
}

function onDrop(e) {
  dragging.value = false;
  if (e.dataTransfer.files.length) return onFiles(e.dataTransfer.files);
  const dropped = e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain');
  if (dropped) { link.value = dropped.trim(); onLink(); }
}

function onLink() {
  const value = link.value.trim();
  if (!value) {
    error.value = 'Paste a link first.';
    return;
  }
  choices.value = [];
  run('Finding the clip…', async () => {
    const media = await resolveLink(value);
    const i = linkedIndex(value);
    const one = media.length === 1 ? media[0] : media.find((m) => m.index === i);
    if (one) return pick(one);
    choices.value = media;
  });
}

function pick(media) {
  return run('Downloading…', async () => {
    choices.value = [];
    await useBlob(await downloadMedia(media));
  });
}

async function paste() {
  try {
    link.value = (await navigator.clipboard.readText()).trim();
    if (link.value) onLink();
  } catch {
    error.value = 'Your browser blocked clipboard access. Paste the link into the box instead.';
  }
}
</script>

<template>
  <div
    class="drop" :class="{ dragging }"
    @dragover.prevent="dragging = true" @dragleave="dragging = false" @drop.prevent="onDrop"
  >
    <div class="drop-art" aria-hidden="true">
      <span class="card c1">GIF</span>
      <span class="card c2">MP4</span>
      <span class="card c3">MOV</span>
    </div>
    <button class="btn" type="button" :disabled="!!busy" aria-describedby="drop-hint" @click="fileInput.click()">
      Choose a video or GIF
    </button>
    <p id="drop-hint" class="muted"><span class="drop-only">or drop it here. </span>MP4, MOV, WebM or GIF, up to 20 MB.</p>
    <input ref="fileInput" type="file" accept="video/*,image/gif" class="sr-only" tabindex="-1" aria-hidden="true" @change="onFiles($event.target.files)">
  </div>

  <div class="or" aria-hidden="true"><span>or</span></div>

  <form class="link" novalidate @submit.prevent="onLink">
    <label for="link">Paste a link</label>
    <div class="field" :class="{ invalid: !!error }">
      <input
        id="link" v-model="link" type="url" inputmode="url" autocomplete="off" autocapitalize="none" spellcheck="false"
        enterkeyhint="go" placeholder="https://x.com/…" :disabled="!!busy"
        aria-describedby="link-hint link-error" :aria-invalid="!!error"
      >
      <button v-if="!link" class="btn ghost" type="button" :disabled="!!busy" @click="paste">Paste</button>
      <button v-else class="btn" :disabled="!!busy">Load</button>
    </div>
    <p id="link-hint" class="muted hint">Works with X (Twitter), Giphy, Tenor and direct file links.</p>
  </form>

  <p class="status" role="status" aria-live="polite">
    <span v-if="busy" class="spin" aria-hidden="true" />{{ busy }}
  </p>
  <p v-if="error" id="link-error" class="err" role="alert">{{ error }}</p>

  <div v-if="choices.length" class="choices">
    <p id="choices-title" class="choices-title">This post has {{ choices.length }} clips. Pick one.</p>
    <ul class="grid" aria-labelledby="choices-title">
      <li v-for="(m, i) in choices" :key="m.url">
        <button type="button" class="choice" :aria-label="`Use clip ${i + 1}`" @click="pick(m)">
          <img v-if="m.thumb" :src="m.thumb" alt="" loading="lazy">
          <span v-else aria-hidden="true">{{ i + 1 }}</span>
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.drop {
  display: grid; justify-items: center; gap: 4px; padding: 26px 16px 22px; text-align: center;
  border: 2px dashed var(--edge); border-radius: 20px; background: var(--paper-2);
  transition: border-color .15s, background-color .15s;
}
.drop.dragging { border-color: var(--ink); background: #fff1c2; }
.drop p { margin: 8px 0 0; }

.drop-art { position: relative; width: 170px; height: 64px; margin-bottom: 14px; }
.card {
  position: absolute; top: 8px; display: grid; place-items: center; width: 62px; height: 50px; border-radius: 12px;
  font-weight: 800; font-size: .85rem; color: var(--ink); box-shadow: var(--shadow-sticker);
  transition: transform 260ms var(--ease-out);
}
.c1 { left: 6px; rotate: -12deg; background: var(--sun); }
.c2 { left: 54px; top: 0; rotate: 4deg; background: var(--pink); z-index: 1; }
.c3 { left: 102px; rotate: 14deg; background: var(--sky); }
@media (hover: hover) and (pointer: fine) {
  .drop:hover .c1 { transform: translate(-6px, -3px); }
  .drop:hover .c2 { transform: translateY(-6px); }
  .drop:hover .c3 { transform: translate(6px, -3px); }
}
.drop.dragging .card { transform: translateY(-8px); }

/* Phones can't drag files in, so drop the decoration and the drop wording and keep both ways in on the first screen. */
@media (pointer: coarse) { .drop-only { display: none; } }
@media (max-width: 560px) {
  .drop { padding: 12px 14px 12px; border-radius: 16px; }
  .drop-art { display: none; }
  .drop p { margin-top: 6px; font-size: .88rem; }
  .or { margin: 10px 0 6px; }
  .link label { margin-bottom: 6px; }
  .hint { font-size: .88rem; }
}

.or { display: flex; align-items: center; gap: 12px; margin: 16px 0 10px; color: var(--muted); font-weight: 600; font-size: .9rem; }
.or::before, .or::after { content: ''; flex: 1; border-top: 1.5px solid var(--cut); }

.link label { display: block; margin-bottom: 8px; font-weight: 700; }
.field {
  display: flex; gap: 6px; padding: 5px; border-radius: 999px; background: var(--paper);
  border: 2px solid var(--edge); transition: border-color .15s;
}
.field:focus-within { border-color: var(--focus); box-shadow: 0 0 0 3px #1f3fd133; }
.field.invalid { border-color: var(--danger); }
.field input {
  flex: 1; min-width: 0; padding: 0 12px; border: 0; background: none; color: var(--ink);
}
.field input::placeholder { color: var(--muted); opacity: 1; }
.field input:focus { outline: none; }
.field .btn { min-height: 42px; padding: 0 18px; box-shadow: none; flex: none; }
.field .btn:active:not(:disabled) { transform: scale(.97); }
.hint { margin: 8px 0 0; }

.status:empty { margin: 0; }
.status { margin: 12px 0 0; color: var(--muted); font-weight: 600; }
.spin {
  display: inline-block; width: .9em; height: .9em; margin-right: .5em; vertical-align: -2px;
  border: 2.5px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: spin .7s linear infinite;
}
@keyframes spin { to { transform: rotate(1turn); } }
.err { margin: 6px 0 0; }

.choices-title { margin: 14px 0 10px; font-weight: 700; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(110px, 40%), 1fr)); gap: 14px; margin: 0; padding: 6px; list-style: none; }
.choice {
  display: grid; place-items: center; width: 100%; aspect-ratio: 1; padding: 0; border: 0; border-radius: 14px; overflow: hidden;
  cursor: pointer; background: var(--paper-2); box-shadow: var(--shadow-sticker); font-weight: 800; font-size: 1.4rem;
  transition: transform 160ms var(--ease-out);
}
.choice img { width: 100%; height: 100%; object-fit: cover; display: block; }
.choice:active { transform: scale(.96); }
@media (hover: hover) and (pointer: fine) { .choice:hover { transform: rotate(-3deg) scale(1.03); } }
</style>
