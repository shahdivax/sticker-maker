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
}

function onDrop(e) {
  dragging.value = false;
  if (e.dataTransfer.files.length) return onFiles(e.dataTransfer.files);
  const dropped = e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain');
  if (dropped) { link.value = dropped.trim(); onLink(); }
}

function onLink() {
  const value = link.value.trim();
  if (!value) return;
  choices.value = [];
  run('Finding the clip…', async () => {
    const media = await resolveLink(value);
    const i = linkedIndex(value);
    const one = media.length === 1 ? media[0] : media[i];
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
    onLink();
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
    <button class="btn" type="button" :disabled="!!busy" @click="fileInput.click()">Choose a video or GIF</button>
    <p class="muted">or drop it here. MP4, MOV, WebM or GIF, up to 20 MB.</p>
    <input ref="fileInput" type="file" accept="video/*,image/gif" hidden @change="onFiles($event.target.files)">
  </div>

  <form class="link" @submit.prevent="onLink">
    <label for="link">Or paste a link</label>
    <div class="field">
      <input
        id="link" v-model="link" type="url" inputmode="url" autocomplete="off" spellcheck="false"
        placeholder="x.com, Giphy, Tenor, or a direct file link" :disabled="!!busy"
      >
      <button v-if="!link" class="btn quiet" type="button" :disabled="!!busy" @click="paste">Paste</button>
      <button v-else class="btn" :disabled="!!busy">Load</button>
    </div>
  </form>

  <p v-if="busy" class="status" role="status">{{ busy }}</p>
  <p v-if="error" class="err" role="alert">{{ error }}</p>

  <div v-if="choices.length" class="choices">
    <p>This post has {{ choices.length }} clips. Pick one.</p>
    <div class="grid">
      <button v-for="(m, i) in choices" :key="m.url" type="button" class="choice" @click="pick(m)">
        <img v-if="m.thumb" :src="m.thumb" :alt="`Clip ${i + 1}`" loading="lazy">
        <span v-else>Clip {{ i + 1 }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.drop {
  display: grid; justify-items: center; gap: 6px; padding: 30px 16px; text-align: center;
  border: 2px dashed var(--line); border-radius: 22px; background: var(--white);
  transition: border-color .15s, background-color .15s;
}
.drop.dragging { border-color: var(--grape); background: color-mix(in srgb, var(--grape) 8%, var(--white)); }
.drop p { margin: 4px 0 0; }

.link { margin-top: 18px; }
.link label { display: block; margin-bottom: 6px; font-weight: 600; }
.field {
  display: flex; gap: 6px; padding: 5px; border-radius: 999px; background: var(--white);
  box-shadow: inset 0 0 0 1.5px var(--line);
}
.field:focus-within { box-shadow: inset 0 0 0 2px var(--grape); }
.field input {
  flex: 1; min-width: 0; padding: 0 14px; border: 0; background: none; font-size: 16px; /* 16px stops iOS zoom */
}
.field input:focus { outline: none; }
.field .btn { min-height: 42px; padding: 0 18px; }

.status { color: var(--muted); }
.status::before {
  content: ''; display: inline-block; width: .8em; height: .8em; margin-right: .5em; vertical-align: -1px;
  border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: spin .7s linear infinite;
}
@keyframes spin { to { transform: rotate(1turn); } }

.choices p { font-weight: 600; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 10px; }
.choice {
  aspect-ratio: 1; padding: 0; border: 0; border-radius: 14px; overflow: hidden; cursor: pointer;
  background: var(--white); box-shadow: inset 0 0 0 1.5px var(--line);
}
.choice img { width: 100%; height: 100%; object-fit: cover; display: block; }
.choice:hover img { opacity: .85; }
</style>
