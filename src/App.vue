<script setup>
import { ref, shallowRef, nextTick, computed, watch, onMounted, onUnmounted, provide } from 'vue';
import Step from './components/Step.vue';
import SourcePicker from './components/SourcePicker.vue';
import StickerEditor from './components/StickerEditor.vue';
import StickerResult from './components/StickerResult.vue';
import SideMenu from './components/SideMenu.vue';
import XDownloader from './components/XDownloader.vue';
import CoffeeLink from './components/CoffeeLink.vue';
import SupportPopup from './components/SupportPopup.vue';
import SponsorSlots from './components/SponsorSlots.vue';
import { loadSource } from './lib/source.js';

// Two tools on one page, each with its own path. The build also writes x-video-downloader/index.html
// with that page's own title and share card (see vite.config.js), so the path works without rewrites.
const TOOLS = [
  { id: 'maker', href: '/', label: 'Sticker maker', blurb: 'Clip or GIF → animated WhatsApp sticker', icon: 'p.', tone: 'pink', title: 'peel. – animated WhatsApp sticker maker' },
  { id: 'x', href: '/x-video-downloader', label: 'X video downloader', blurb: 'Save videos and GIFs from any post', icon: '↓', tone: 'sky', title: 'X video downloader – save videos from X in HD | peel.' },
];
const toolFromPath = () => (location.pathname.replace(/\/+$/, '') === '/x-video-downloader' ? 'x' : 'maker');
const tool = ref(toolFromPath());
const h1 = ref(null);

async function showTool(id, { focus = true } = {}) {
  tool.value = id;
  if (!focus) return;
  await nextTick();
  h1.value?.focus({ preventScroll: true });
  window.scrollTo({ top: 0 });
}
// Switch tools without a page load. Plain links still work if this script hasn't run.
function navigate(id, opts) {
  const href = TOOLS.find((t) => t.id === id).href;
  if (location.pathname !== href) history.pushState(null, '', href);
  if (tool.value !== id) showTool(id, opts);
}
const onPop = () => showTool(toolFromPath());
onMounted(() => addEventListener('popstate', onPop));
onUnmounted(() => removeEventListener('popstate', onPop));
watch(tool, (t) => { document.title = TOOLS.find((x) => x.id === t).title; }, { immediate: true });

// "Make a sticker from this" in the downloader: load the clip, then switch tools.
async function stickerFromVideo(blob) {
  const s = await loadSource(blob);
  navigate('maker', { focus: false }); // onSource moves focus to the trim step instead
  pickerKey.value++;
  onSource(s);
}

const source = shallowRef(null);  // see lib/source.js for the shape
const result = shallowRef(null);  // { blob, size }
const editorKey = ref(0);         // remount the editor per source so its state resets
const pickerKey = ref(0);         // remount the picker on "Make another" so the old link is cleared
const pickStep = ref(null);
const editStep = ref(null);
const resultStep = ref(null);

// Small support card, shown after the first sticker or saved X video of a visit. Later successes only get
// the quiet inline note, and that note stays hidden while the card is up so there's one ask at a time.
const supportOpen = ref(false);
const supportTick = ref(0);
provide('supportOpen', supportOpen);
function showSupport() {
  try {
    if (sessionStorage.getItem('peel-support-shown')) return;
    sessionStorage.setItem('peel-support-shown', '1');
  } catch { /* storage blocked: fall through and show it */ }
  supportTick.value++;
  supportOpen.value = true;
}

// After each step, send focus (and the view) to the next one so keyboard and screen-reader users follow along.
async function reveal(step) {
  await nextTick();
  step.value?.focusHeading();
}

function onSource(s) {
  source.value = s;
  result.value = null;
  editorKey.value++;
  reveal(editStep);
}
function onResult(r) {
  result.value = r;
  showSupport();
  reveal(resultStep);
}
function restart() {
  source.value = null;
  result.value = null;
  pickerKey.value++;
  reveal(pickStep);
}

const xFaqs = [
  ['Which links work?', 'Links to a post on x.com or twitter.com. If the post has several videos, or quotes a post with a video, you get all of them.'],
  ['Why can’t it find the video?', 'Posts from private accounts, deleted posts and some age-restricted posts can’t be read. A YouTube link inside a post isn’t an X video, so it won’t show up.'],
  ['Where does the file go?', 'To your Downloads. On iPhone, open the Files app and look in Downloads. On Android, check Downloads or your gallery.'],
  ['Can I use any video I download?', 'Only use videos you have the right to use, and credit the person who posted them.'],
];
const makerFaqs = [
  ['Will it show up as a sticker in WhatsApp?', 'If the file is under about 500 KB, yes. Bigger files arrive as a plain GIF. The 320 px size and shorter clips keep files small, and the app tells you when you’re over.'],
  ['Which links can I paste?', 'Posts from X (Twitter), Giphy and Tenor, and direct links to a video or GIF file. Instagram, TikTok and YouTube block this, so save the video to your phone and upload it.'],
  ['Does it work on iPhone and Android?', 'Yes, in the browser you already have. Copy and paste into WhatsApp depends on the phone. If paste does nothing, download the GIF and share it from your gallery.'],
  ['Do you keep my clips?', 'No. Stickers are made on your device. Links pass through a relay only so your browser can download the file. Nothing is saved.'],
];
const faqs = computed(() => (tool.value === 'x' ? xFaqs : makerFaqs));
</script>

<template>
  <a class="skip" href="#sheet">Skip to the tool</a>

  <div class="page">
    <header class="intro on-mat">
      <div class="top-row">
        <a class="logo" href="/" @click.prevent="navigate('maker')">
          <span class="logo-mark" aria-hidden="true">p.</span>
          <span class="logo-word">peel.</span>
        </a>
        <SideMenu :current="tool" :tools="TOOLS" @navigate="navigate" />
      </div>

      <template v-if="tool === 'x'">
        <h1 ref="h1" tabindex="-1">Save videos from X.</h1>
        <p class="lede">Paste a post link. Get every video in it, in the quality you want<span class="wide-only">, or turn one into a sticker</span>.</p>
        <ul class="facts">
          <li><span class="chip pink" aria-hidden="true">✦</span>Free</li>
          <li><span class="chip sun" aria-hidden="true">✦</span>Up to 4K</li>
          <li><span class="chip sky" aria-hidden="true">✦</span>All videos in a post</li>
        </ul>
      </template>
      <template v-else>
      <h1 ref="h1" tabindex="-1">Peel off the best four seconds.</h1>
      <p class="lede">
        <span class="wide-only">Drop in a clip or paste a link. Trim it, frame it, and send it as an animated WhatsApp sticker.</span>
        <span class="phone-only">Turn a clip or link into an animated WhatsApp sticker.</span>
      </p>

      <ul class="facts">
        <li><span class="chip pink" aria-hidden="true">✦</span><span>Free<span class="wide-only">, no watermark</span></span></li>
        <li><span class="chip sun" aria-hidden="true">✦</span>No account</li>
        <li><span class="chip sky" aria-hidden="true">✦</span><span><span class="wide-only">Made on</span><span class="phone-only">On</span> your device</span></li>
      </ul>
      </template>

      <p class="users"><span class="users-dot" aria-hidden="true"></span><b>20,000+</b> active users</p>
    </header>

    <main id="sheet" class="sheet" tabindex="-1" :aria-label="tool === 'x' ? 'X video downloader' : 'Sticker maker'">
      <div v-show="tool === 'x'" class="x-tool">
        <h2 class="tool-title"><span class="n" aria-hidden="true">↓</span>Find the videos</h2>
        <XDownloader :to-sticker="stickerFromVideo" @saved="showSupport" />
      </div>
      <!-- v-show, not v-if: switching tools keeps a sticker in progress. -->
      <div v-show="tool === 'maker'">
      <!-- The one decorative flourish: a die-cut sticker stuck on the sheet's corner, its edge lifting. -->
      <div class="hero-sticker" aria-hidden="true"><span>4s</span><small>max</small></div>
      <Step ref="pickStep" :n="1" title="Pick a clip" :done="!!source">
        <SourcePicker :key="pickerKey" @source="onSource" />
      </Step>
      <Step v-if="source" ref="editStep" :n="2" title="Trim and frame" :done="!!result">
        <StickerEditor :key="editorKey" :source="source" @result="onResult" />
      </Step>
      <Step v-if="result" ref="resultStep" :n="3" title="Send it">
        <StickerResult :blob="result.blob" :size="result.size" @restart="restart" />
      </Step>
      </div>
    </main>

    <SponsorSlots />

    <section class="faq on-mat" aria-labelledby="faq-title">
      <h2 id="faq-title">Good to know</h2>
      <div class="faq-list">
        <details v-for="[q, a] in faqs" :key="q">
          <summary>{{ q }}</summary>
          <p>{{ a }}</p>
        </details>
      </div>
    </section>

    <footer class="foot on-mat">
      <div class="foot-about">
        <span>peel. makes stickers and saves X videos in your browser.</span>
        <span class="credit">
          <span>Made by Divax Shah</span>
          <span class="credit-item"><span aria-hidden="true">·</span> <a href="https://divaxshah.com" target="_blank" rel="noopener noreferrer">divaxshah.com</a></span>
          <span class="credit-item"><span aria-hidden="true">·</span> <a href="https://x.com/divax_shah_" target="_blank" rel="noopener noreferrer">@divax_shah_</a></span>
        </span>
      </div>
      <div class="foot-links">
        <CoffeeLink variant="foot" />
        <a href="#sheet">Back to the tool</a>
      </div>
    </footer>
  </div>

  <SupportPopup :open="supportOpen" :tick="supportTick" @close="supportOpen = false" />
</template>

<style scoped>
.skip {
  position: absolute; left: 12px; top: -100px; z-index: 10; padding: 10px 16px; border-radius: 10px;
  background: var(--sun); color: var(--ink); font-weight: 700; text-decoration: none;
}
.skip:focus { top: 12px; }

/* Phones: one column. Wide screens: intro on the left (sticky), the sheet on the right. */
.page {
  display: grid; gap: 28px;
  width: min(100% - 28px, 1180px); margin-inline: auto;
  padding: max(18px, env(safe-area-inset-top)) 0 max(28px, env(safe-area-inset-bottom));
  grid-template-areas: 'intro' 'sheet' 'sponsors' 'faq' 'foot';
}
@media (min-width: 960px) {
  .page {
    grid-template-columns: minmax(0, 1fr) minmax(0, 560px); column-gap: 56px; row-gap: 56px; padding-top: 40px;
    grid-template-rows: auto auto 1fr auto;
    grid-template-areas: 'intro sheet' 'sponsors sheet' 'faq sheet' 'foot foot';
    align-items: start;
  }
}

.intro { grid-area: intro; position: relative; }
.top-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
h1:focus { outline: none; }

.x-tool { padding-top: 18px; }
.tool-title { display: flex; align-items: center; gap: 12px; margin: 0 0 18px; font-size: clamp(1.3rem, 3.6vw, 1.55rem); font-weight: 800; letter-spacing: -.02em; }
.tool-title .n {
  flex: none; display: grid; place-items: center; width: 34px; height: 34px; border-radius: 11px; rotate: -6deg;
  background: var(--sky); color: var(--ink); font-weight: 800; border: 2px solid var(--ink);
}
@media (max-width: 560px) { .x-tool { padding-top: 12px; } .tool-title { margin-bottom: 10px; } }
.logo { display: inline-flex; align-items: center; gap: 10px; color: var(--cream); text-decoration: none; border-radius: 12px; }
.logo-mark {
  display: grid; place-items: center; width: 40px; height: 40px; border-radius: 12px; rotate: -8deg;
  background: var(--sun); color: var(--ink); font-weight: 800; font-size: 1.1rem; box-shadow: 0 0 0 3px var(--die);
}
.logo-word { font-weight: 800; font-size: 1.4rem; letter-spacing: -.03em; }

h1 {
  margin: 32px 0 16px; max-width: 11ch;
  font-size: clamp(2.6rem, 9vw, 5rem); line-height: .95; font-weight: 800; letter-spacing: -.045em;
  font-stretch: 85%; text-wrap: balance;
}
.lede { margin: 0 0 22px; max-width: 40ch; color: var(--mat-muted); font-size: clamp(1.05rem, 2.6vw, 1.2rem); text-wrap: pretty; }

.facts { display: flex; flex-wrap: wrap; gap: 10px 18px; margin: 0; padding: 0; list-style: none; font-weight: 600; font-size: .95rem; }
.facts li { display: inline-flex; align-items: center; gap: 8px; }
.users {
  display: inline-flex; align-items: center; gap: 8px; margin: 16px 0 0; padding: 5px 13px 5px 11px;
  border: 1.5px solid var(--mat-grid-strong); border-radius: 999px; color: var(--cream);
  font-size: .9rem; font-weight: 600; line-height: 1.3;
}
.users b { font-weight: 800; }
.users-dot { width: 8px; height: 8px; border-radius: 50%; background: #7ee2a8; box-shadow: 0 0 0 3px #7ee2a833; }
@media (max-width: 560px) { .users { margin-top: 10px; padding: 3px 11px 3px 9px; font-size: .8rem; } .users-dot { width: 7px; height: 7px; } }
.chip { display: grid; place-items: center; width: 22px; height: 22px; border-radius: 7px; color: var(--ink); font-size: .7rem; }
.pink { background: var(--pink); } .sun { background: var(--sun); } .sky { background: var(--sky); }

.hero-sticker {
  position: absolute; right: -4px; top: -34px; z-index: 1; display: grid; place-items: center; align-content: center;
  width: 108px; height: 108px; border-radius: 50%; rotate: 12deg;
  background: var(--pink); color: var(--ink); box-shadow: var(--shadow-sticker);
  animation: wobble 5s ease-in-out infinite;
}
.hero-sticker span { font-size: 2.6rem; font-weight: 800; line-height: .9; letter-spacing: -.04em; }
.hero-sticker small { font-weight: 700; font-size: .85rem; }
/* the lifted corner */
.hero-sticker::after {
  content: ''; position: absolute; right: 6px; bottom: 6px; width: 30px; height: 30px; border-radius: 0 0 50% 0;
  background: linear-gradient(135deg, transparent 50%, #e9e2d2 50%, #fff 100%);
  box-shadow: -3px -3px 6px #00000026;
}
@keyframes wobble { 50% { rotate: 6deg; } }
@media (min-width: 960px) { .hero-sticker { right: -18px; } }
@media (max-width: 560px) { .hero-sticker { width: 64px; height: 64px; right: -2px; top: -14px; } .hero-sticker span { font-size: 1.45rem; } .hero-sticker small { font-size: .7rem; } .hero-sticker::after { width: 18px; height: 18px; right: 4px; bottom: 4px; } }

.sheet {
  grid-area: sheet; position: relative; min-width: 0;
  padding: 6px clamp(16px, 4vw, 30px) clamp(18px, 4vw, 30px);
  border-radius: 26px; background: var(--paper); color: var(--ink); box-shadow: var(--shadow-sheet);
}
.sheet:focus { outline: none; }

.faq { grid-area: faq; }
.faq h2 { margin: 0 0 10px; font-size: 1.5rem; font-weight: 800; letter-spacing: -.02em; }
.faq-list details { border-bottom: 1px solid var(--mat-grid-strong); }
summary {
  display: flex; justify-content: space-between; align-items: center; gap: 16px; min-height: 56px; padding: 8px 0;
  font-weight: 650; cursor: pointer; list-style: none; border-radius: 6px;
}
summary::-webkit-details-marker { display: none; }
summary::after {
  content: '+'; flex: none; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%;
  background: var(--cream); color: var(--ink); font-size: 1.2rem; font-weight: 700; line-height: 1;
  transition: rotate 200ms var(--ease-out);
}
details[open] summary::after { rotate: 45deg; }
details p { margin: 0 0 16px; color: var(--mat-muted); max-width: 58ch; }

/* Phones: the tool has to start on the first screen, so the intro shrinks to a compact header. */
.phone-only { display: none; }
@media (max-width: 560px) {
  .phone-only { display: inline; }
  .wide-only { display: none; }
  .page { gap: 20px; padding-top: max(12px, env(safe-area-inset-top)); }
  .logo-mark { width: 32px; height: 32px; border-radius: 10px; font-size: .95rem; }
  .logo-word { font-size: 1.2rem; }
  h1 { margin: 10px 0 8px; max-width: none; font-size: clamp(2rem, 9.4vw, 2.4rem); }
  .lede { margin-bottom: 12px; font-size: 1rem; line-height: 1.4; }
  .facts { gap: 6px 12px; font-size: .82rem; }
  .chip { width: 18px; height: 18px; border-radius: 6px; font-size: .6rem; }
}

.foot {
  grid-area: foot; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px 16px;
  padding-top: 20px; border-top: 1px solid var(--mat-grid-strong); color: var(--mat-muted); font-size: .95rem;
}
.foot-about { display: grid; gap: 4px; }
.credit { display: flex; flex-wrap: wrap; gap: 2px 8px; font-size: .9rem; }
.credit-item { display: inline-flex; gap: 8px; white-space: nowrap; }
@media (max-width: 560px) { .credit > span:first-child { flex-basis: 100%; } .credit > .credit-item:nth-child(2) > span[aria-hidden] { display: none; } }
.credit a { color: var(--cream); font-weight: 650; text-underline-offset: 4px; border-radius: 4px; }
.foot-links { display: flex; align-items: center; flex-wrap: wrap; gap: 10px 18px; }
.foot a { color: var(--cream); font-weight: 650; text-underline-offset: 4px; border-radius: 4px; }
</style>
