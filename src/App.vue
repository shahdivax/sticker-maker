<script setup>
import { ref, shallowRef, nextTick } from 'vue';
import Step from './components/Step.vue';
import SourcePicker from './components/SourcePicker.vue';
import StickerEditor from './components/StickerEditor.vue';
import StickerResult from './components/StickerResult.vue';

const source = shallowRef(null);  // see lib/source.js for the shape
const result = shallowRef(null);  // { blob, size }
const editorKey = ref(0);         // remount the editor per source so its state resets
const pickerKey = ref(0);         // remount the picker on "Make another" so the old link is cleared
const pickStep = ref(null);
const editStep = ref(null);
const resultStep = ref(null);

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
  reveal(resultStep);
}
function restart() {
  source.value = null;
  result.value = null;
  pickerKey.value++;
  reveal(pickStep);
}

const faqs = [
  ['Will it show up as a sticker in WhatsApp?', 'If the file is under about 500 KB, yes. Bigger files arrive as a plain GIF. The 320 px size and shorter clips keep files small, and the app tells you when you’re over.'],
  ['Which links can I paste?', 'Posts from X (Twitter), Giphy and Tenor, and direct links to a video or GIF file. Instagram, TikTok and YouTube block this, so save the video to your phone and upload it.'],
  ['Does it work on iPhone and Android?', 'Yes, in the browser you already have. Copy and paste into WhatsApp depends on the phone. If paste does nothing, download the GIF and share it from your gallery.'],
  ['Do you keep my clips?', 'No. Stickers are made on your device. Links pass through a relay only so your browser can download the file. Nothing is saved.'],
];
</script>

<template>
  <a class="skip" href="#sheet">Skip to the sticker maker</a>

  <div class="page">
    <header class="intro on-mat">
      <a class="logo" href="/">
        <span class="logo-mark" aria-hidden="true">p.</span>
        <span class="logo-word">peel.</span>
      </a>

      <h1>Peel off the best four seconds.</h1>
      <p class="lede">
        <span class="wide-only">Drop in a clip or paste a link. Trim it, frame it, and send it as an animated WhatsApp sticker.</span>
        <span class="phone-only">Turn a clip or link into an animated WhatsApp sticker.</span>
      </p>

      <ul class="facts">
        <li><span class="chip pink" aria-hidden="true">✦</span><span>Free<span class="wide-only">, no watermark</span></span></li>
        <li><span class="chip sun" aria-hidden="true">✦</span>No account</li>
        <li><span class="chip sky" aria-hidden="true">✦</span><span><span class="wide-only">Made on</span><span class="phone-only">On</span> your device</span></li>
      </ul>

    </header>

    <main id="sheet" class="sheet" tabindex="-1" aria-label="Sticker maker">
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
    </main>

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
      <span>peel. makes stickers in your browser.</span>
      <a href="#sheet">Back to the maker</a>
    </footer>
  </div>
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
  grid-template-areas: 'intro' 'sheet' 'faq' 'foot';
}
@media (min-width: 960px) {
  .page {
    grid-template-columns: minmax(0, 1fr) minmax(0, 560px); column-gap: 56px; row-gap: 56px; padding-top: 40px;
    grid-template-rows: auto 1fr auto;
    grid-template-areas: 'intro sheet' 'faq sheet' 'foot foot';
    align-items: start;
  }
}

.intro { grid-area: intro; position: relative; }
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
.foot a { color: var(--cream); font-weight: 650; text-underline-offset: 4px; border-radius: 4px; }
</style>
