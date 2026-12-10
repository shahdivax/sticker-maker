<script setup>
import { ref } from 'vue';
import { loadSource } from '../lib/source.js';

const emit = defineEmits(['source']);
const url = ref('');
const error = ref('');
const loading = ref(false);

async function load(getBlob) {
  error.value = '';
  loading.value = true;
  try {
    emit('source', await loadSource(await getBlob()));
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

function onFile(e) {
  const file = e.target.files[0];
  if (file) load(() => file);
}

function onUrl() {
  if (!url.value.trim()) return;
  load(async () => {
    let res;
    try {
      res = await fetch(url.value.trim());
    } catch {
      throw new Error("Couldn't fetch that link. Many sites block direct downloads; save the file and upload it instead.");
    }
    if (!res.ok) throw new Error(`That link returned HTTP ${res.status}.`);
    return res.blob();
  });
}
</script>

<template>
  <section>
    <input type="file" accept="video/*,image/gif" :disabled="loading" @change="onFile">
    <form class="row url" @submit.prevent="onUrl">
      <input v-model="url" type="url" placeholder="…or paste a direct link to a video/GIF">
      <button class="secondary" :disabled="loading">Load</button>
    </form>
    <p class="muted">MP4, MOV, WebM or GIF up to 20 MB. Everything runs in your browser.</p>
    <p v-if="loading" class="muted">Loading…</p>
    <p v-if="error" class="err">{{ error }}</p>
  </section>
</template>

<style scoped>
.url { margin-top: 8px; }
.url input { flex: 1; min-width: 0; padding: 8px; border-radius: 8px; border: 1px solid #8886; }
</style>
