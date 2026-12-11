<script setup>
import { ref, computed, nextTick } from 'vue';
import CoffeeLink from './CoffeeLink.vue';
import {
  lookupPost, estimateBytes, formatBytes, formatTime, qualityName, fetchWithProgress, saveBlob, stickerVariant,
} from '../lib/xvideo.js';

// toSticker(blob) loads a clip into the sticker maker. It's a prop, not an event, so its errors show here.
const props = defineProps({ toSticker: { type: Function, required: true } });
const emit = defineEmits(['saved']); // a video finished saving, so the support card can show

const link = ref('');
const post = ref(null);
const error = ref('');
const status = ref('');       // announced to screen readers
const looking = ref(false);
const job = ref(null);        // { key, progress, controller } while a download runs
const results = ref(null);
const saved = ref(false);     // a video from this post was saved, so the quiet support note shows

const busy = computed(() => looking.value || !!job.value);

async function lookup() {
  const value = link.value.trim();
  if (!value) { error.value = 'Paste a link first.'; return; }
  error.value = '';
  post.value = null;
  saved.value = false;
  looking.value = true;
  status.value = 'Looking up the post…';
  try {
    const p = await lookupPost(value);
    post.value = p;
    status.value = p.videos.length
      ? `Found ${p.videos.length} ${p.videos.length === 1 ? 'video' : 'videos'}.`
      : '';
    if (!p.videos.length) error.value = 'That post has no videos or GIFs. Photos and text can’t be downloaded here.';
    else setTimeout(() => results.value?.focus(), 0);
  } catch (err) {
    error.value = err.message;
    status.value = '';
  } finally {
    looking.value = false;
  }
}

const input = ref(null);
async function again() {
  job.value?.controller.abort();
  post.value = null;
  saved.value = false;
  link.value = '';
  error.value = '';
  status.value = '';
  await nextTick();
  input.value?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  input.value?.focus({ preventScroll: true });
}

async function paste() {
  try {
    link.value = (await navigator.clipboard.readText()).trim();
    if (link.value) lookup();
  } catch {
    error.value = 'Your browser blocked clipboard access. Paste the link into the box instead.';
  }
}

async function run(key, url, label, then) {
  const controller = new AbortController();
  job.value = { key, progress: 0, controller };
  error.value = '';
  status.value = `${label}…`;
  try {
    const blob = await fetchWithProgress(url, (p) => { job.value.progress = p; }, controller.signal);
    await then(blob);
  } catch (err) {
    if (err.name === 'AbortError') status.value = 'Download cancelled.';
    else if (err instanceof TypeError) {
      // Network or CORS trouble: let the browser open the file itself, where Save works.
      window.open(url, '_blank', 'noopener,noreferrer');
      status.value = '';
      if (!key.endsWith(':sticker')) { saved.value = true; emit('saved'); } // the file opened so the user can save it
      error.value = 'The download was blocked, so the video opened in a new tab. Press and hold it (or right-click) to save it.';
    } else error.value = err.message;
  } finally {
    job.value = null;
  }
}

const fileName = (i, v) => `${post.value.author.handle || 'x'}-${post.value.id}${post.value.videos.length > 1 ? `-${i + 1}` : ''}-${v.height}p.mp4`;

function download(i, v) {
  run(`${i}:${v.url}`, v.url, `Downloading ${v.height}p`, (blob) => {
    saveBlob(blob, fileName(i, v));
    saved.value = true;
    emit('saved');
    status.value = `Saved ${fileName(i, v)}.`;
  });
}

function sticker(i, video) {
  const v = stickerVariant(video);
  run(`${i}:sticker`, v.url, 'Loading it into the sticker maker', async (blob) => {
    status.value = '';
    await props.toSticker(blob);
  });
}

const pct = (key) => (job.value?.key === key && job.value.progress != null ? Math.round(job.value.progress * 100) : null);
const running = (key) => job.value?.key === key;
const sizeOf = (v, video) => {
  const b = estimateBytes(v, video.duration);
  return b ? `${v.bytes ? '' : 'about '}${formatBytes(b)}` : 'MP4';
};
</script>

<template>
  <form class="link" novalidate @submit.prevent="lookup">
    <label for="xlink">Paste a link to a post on X</label>
    <div class="field" :class="{ invalid: !!error && !post }">
      <input
        id="xlink" ref="input" v-model="link" type="url" inputmode="url" autocomplete="off" autocapitalize="none" spellcheck="false"
        enterkeyhint="go" placeholder="https://x.com/…/status/…" :disabled="busy"
        aria-describedby="xlink-hint" :aria-invalid="!!error && !post"
      >
      <button v-if="!link" class="btn ghost" type="button" :disabled="busy" @click="paste">Paste</button>
      <button v-else class="btn" :disabled="busy">Find videos</button>
    </div>
    <p id="xlink-hint" class="muted hint">Links from x.com or twitter.com. You get every video in the post, and in any post it quotes.</p>
  </form>

  <p class="status" role="status" aria-live="polite">
    <span v-if="looking" class="spin" aria-hidden="true" />{{ status }}
  </p>
  <p v-if="error" class="err" role="alert">{{ error }}</p>

  <section v-if="post?.videos.length" ref="results" class="post" tabindex="-1" aria-label="Videos in this post">
    <header class="who">
      <span class="avatar" aria-hidden="true">{{ (post.author.name || '?').slice(0, 1) }}</span>
      <span class="names">
        <b>{{ post.author.name }}</b>
        <span class="muted">@{{ post.author.handle }}</span>
      </span>
    </header>
    <p v-if="post.text" class="text">{{ post.text }}</p>

    <ul class="videos">
      <li v-for="(video, i) in post.videos" :key="i" class="video">
        <div class="thumb" :style="{ aspectRatio: `${video.width} / ${video.height}` }">
          <img :src="video.thumb" :alt="`Video ${i + 1}${video.quoted ? ', from the quoted post' : ''}`" loading="lazy">
          <span class="badge">{{ video.kind === 'gif' ? 'GIF' : video.duration ? formatTime(video.duration) : 'Video' }}</span>
          <span v-if="video.quoted" class="badge quoted">Quoted post</span>
        </div>

        <h3 class="sr-only">Video {{ i + 1 }}</h3>
        <ul class="qualities" :aria-label="`Download video ${i + 1}`">
          <li v-for="v in video.variants" :key="v.url">
            <button
              type="button" class="quality" :class="{ on: running(`${i}:${v.url}`) }" :disabled="busy"
              :style="pct(`${i}:${v.url}`) != null ? { '--p': `${pct(`${i}:${v.url}`)}%` } : null"
              @click="download(i, v)"
            >
              <span class="sr-only">Download </span>
              <span class="q"><b>{{ v.height }}p</b><span class="tag">{{ qualityName(v.height) }}</span></span>
              <span class="sz">
                <template v-if="running(`${i}:${v.url}`)">{{ pct(`${i}:${v.url}`) ?? '…' }}{{ pct(`${i}:${v.url}`) != null ? '%' : '' }}</template>
                <template v-else>{{ sizeOf(v, video) }}</template>
              </span>
              <svg class="dl" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </button>
          </li>
        </ul>

        <div class="row">
          <button type="button" class="btn sun" :disabled="busy" @click="sticker(i, video)">
            <span aria-hidden="true">✂</span>
            {{ running(`${i}:sticker`) ? `Loading… ${pct(`${i}:sticker`) ?? ''}${pct(`${i}:sticker`) != null ? '%' : ''}` : 'Make a sticker from this' }}
          </button>
          <button v-if="job && job.key.startsWith(`${i}:`)" type="button" class="btn ghost" @click="job.controller.abort()">Cancel</button>
        </div>
      </li>
    </ul>

    <button class="btn ghost again" type="button" @click="again">
      <span aria-hidden="true">↓</span> Download from another post
    </button>
  </section>

  <CoffeeLink v-if="saved && post?.videos.length" message="Liked your download? Even the smallest support helps keep peel. free." />
  <p class="note muted">Only download videos you have the right to use, and credit the creator.</p>
</template>

<style scoped>
.link label { display: block; margin-bottom: 8px; font-weight: 700; }
.hint { margin: 8px 0 0; }
.status:empty { margin: 0; }
.status { margin: 12px 0 0; color: var(--muted); font-weight: 600; }
.err { margin: 6px 0 0; }

.post { margin-top: 18px; padding: 16px; border-radius: 20px; background: var(--paper-2); }
/* Focus lands here only so screen readers start at the results; it isn't a control, so no ring. */
.post:focus, .post:focus-visible { outline: none; }
.who { display: flex; align-items: center; gap: 10px; min-width: 0; }
.avatar {
  flex: none; display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%;
  background: var(--ink); color: var(--sun); font-weight: 800;
}
.names { display: grid; min-width: 0; line-height: 1.25; }
.names > * { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.text {
  margin: 10px 0 0; overflow-wrap: anywhere;
  display: -webkit-box; -webkit-line-clamp: 3; line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
}

.videos { display: grid; gap: 22px; margin: 16px 0 0; padding: 0; list-style: none; }
.video + .video { padding-top: 20px; border-top: 2px dashed var(--cut); }
.thumb {
  position: relative; max-height: 320px; margin-inline: auto; max-width: 100%; border-radius: 14px; overflow: hidden;
  background: var(--ink); box-shadow: var(--shadow-sticker);
}
.thumb img { display: block; width: 100%; height: 100%; object-fit: cover; }
.badge {
  position: absolute; left: 10px; bottom: 10px; padding: 2px 9px; border-radius: 8px;
  background: var(--ink); color: var(--cream); font-weight: 700; font-size: .85rem; font-variant-numeric: tabular-nums;
}
.badge.quoted { left: auto; right: 10px; background: var(--sun); color: var(--ink); }

.qualities { display: grid; gap: 8px; margin: 18px 0 0; padding: 0; list-style: none; }
.quality {
  --p: 0%;
  position: relative; display: flex; align-items: center; gap: 12px; width: 100%; min-height: 52px; padding: 0 16px;
  border: 2px solid var(--ink); border-radius: 14px; cursor: pointer; text-align: left; overflow: hidden;
  background: linear-gradient(90deg, var(--sun) var(--p), var(--paper) var(--p));
  transition: transform 140ms var(--ease-out);
}
.quality:active:not(:disabled) { transform: scale(.98); }
.quality:disabled:not(.on) { cursor: not-allowed; border-color: var(--edge); color: var(--muted); }
.quality.on { cursor: progress; }
@media (hover: hover) and (pointer: fine) { .quality:hover:not(:disabled) { background: var(--sun); } }
.q { display: flex; align-items: baseline; gap: 8px; flex: 1; min-width: 0; }
.q b { font-size: 1.1rem; font-weight: 800; font-variant-numeric: tabular-nums; }
.tag { font-size: .8rem; font-weight: 700; }
.sz { font-size: .9rem; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; }
.dl { flex: none; width: 22px; height: 22px; }

.row { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px; }
.row .btn { flex: 1 1 auto; }

.again { width: 100%; margin-top: 22px; }

.note { margin: 18px 0 0; font-size: .88rem; }
</style>
