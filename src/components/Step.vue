<script setup>
import { ref } from 'vue';

defineProps({
  n: { type: Number, required: true },
  title: { type: String, required: true },
  done: { type: Boolean, default: false },
});
const heading = ref(null);

defineExpose({
  focusHeading() {
    heading.value?.focus({ preventScroll: true });
    heading.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
});
</script>

<template>
  <section class="step" :aria-labelledby="`step-${n}`">
    <!-- A perforated cut line separates the steps, like the sheet the stickers come on. -->
    <div class="cut" aria-hidden="true"><span>✂</span></div>
    <h2 :id="`step-${n}`" ref="heading" tabindex="-1">
      <span class="n" :class="{ done }" aria-hidden="true">{{ done ? '✓' : n }}</span>
      <span><span class="sr-only">Step {{ n }}: </span>{{ title }}</span>
    </h2>
    <slot />
  </section>
</template>

<style scoped>
.step { padding: 18px 0 6px; scroll-margin-top: 16px; }
@media (max-width: 560px) { .step:first-of-type { padding-top: 12px; } h2 { margin-bottom: 10px; } }
.cut { position: relative; height: 14px; margin: 0 -6px 14px; }
.cut::before { content: ''; position: absolute; left: 0; right: 0; top: 50%; border-top: 2px dashed var(--cut); }
.cut span { position: absolute; left: 10px; top: 50%; translate: 0 -55%; padding: 0 6px; background: var(--paper); color: var(--edge); font-size: 1rem; }
.step:first-of-type .cut { visibility: hidden; height: 0; margin-bottom: 8px; }

h2 { display: flex; align-items: center; gap: 12px; margin: 0 0 18px; font-size: clamp(1.3rem, 3.6vw, 1.55rem); font-weight: 800; letter-spacing: -.02em; line-height: 1.15; }
h2:focus { outline: none; }
h2:focus-visible { outline: 3px solid var(--focus); outline-offset: 4px; border-radius: 8px; }
.n {
  flex: none; display: grid; place-items: center; width: 34px; height: 34px; border-radius: 11px; rotate: -6deg;
  background: var(--pink); color: var(--ink); font-size: 1rem; font-weight: 800; border: 2px solid var(--ink);
}
.n.done { background: var(--ink); color: var(--pink); }
</style>
