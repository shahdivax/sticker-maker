<script setup>
// Quiet Buy Me a Coffee nudge, shown after a successful conversion, plus a small footer pill.
// variant: 'result' (note on the paper sheet) or 'foot' (small pill on the green mat).
defineProps({
  variant: { type: String, default: 'result' },
  message: { type: String, default: 'Liked your sticker? Even the smallest support helps keep peel. free.' },
});
import { inject, ref } from 'vue';

const HREF = 'https://buymeacoffee.com/divax12345m';
// While the support card is on screen, the inline note waits, so there's only one ask at a time.
const supportOpen = inject('supportOpen', ref(false));
</script>

<template>
  <div v-if="variant === 'result' && !supportOpen" class="bmc-note">
    <p>{{ message }}</p>
    <a class="bmc pill" :href="HREF" target="_blank" rel="noopener noreferrer">
      <svg class="cup" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 8h13v6.5A4.5 4.5 0 0 1 12.5 19h-4A4.5 4.5 0 0 1 4 14.5V8Z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
        <path d="M17 10h1.6a2.6 2.6 0 0 1 0 5.2H17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        <path d="M8 2.8c-.7.9-.7 1.8 0 2.7M12 2.8c-.7.9-.7 1.8 0 2.7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".7" />
      </svg>
      Buy me a coffee
      <span class="sr-only">(opens in a new tab)</span>
    </a>
  </div>
  <a v-else-if="variant !== 'result'" class="bmc" :class="variant" :href="HREF" target="_blank" rel="noopener noreferrer">
    <svg class="cup" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 8h13v6.5A4.5 4.5 0 0 1 12.5 19h-4A4.5 4.5 0 0 1 4 14.5V8Z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
      <path d="M17 10h1.6a2.6 2.6 0 0 1 0 5.2H17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
      <path d="M8 2.8c-.7.9-.7 1.8 0 2.7M12 2.8c-.7.9-.7 1.8 0 2.7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".7" />
    </svg>
    Buy me a coffee
    <span class="sr-only">(opens in a new tab)</span>
  </a>
</template>

<style scoped>
.bmc {
  display: inline-flex; align-items: center; gap: 7px; border-radius: 999px;
  font-weight: 700; line-height: 1.2; text-decoration: none; white-space: nowrap;
  transition: background-color .15s, border-color .15s;
}
.cup { flex: none; width: 18px; height: 18px; }

/* After a successful conversion: a calm note set off by a dashed cut line, with a small outlined pill. */
.bmc-note {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 12px;
  margin-top: 18px; padding-top: 14px; border-top: 2px dashed var(--cut);
}
.bmc-note p { margin: 0; flex: 1 1 200px; color: var(--muted); font-size: .92rem; line-height: 1.4; text-wrap: pretty; }
.bmc.pill {
  flex: none; min-height: 38px; padding: 0 14px 0 11px;
  border: 2px solid var(--ink); background: var(--paper); color: var(--ink); font-size: .9rem;
}
.bmc.pill .cup { color: var(--ink); }
.bmc.pill:active { background: var(--paper-2); }
@media (hover: hover) and (pointer: fine) {
  .bmc.pill:hover { background: var(--paper-2); border-color: var(--ink); }
}

/* At the bottom of the side menu, on paper: a plain, quiet text link. */
.bmc.menu { min-height: 44px; padding: 0 4px; color: var(--ink); font-size: .95rem; text-decoration: underline; text-decoration-color: var(--cut); text-underline-offset: 4px; }
.bmc.menu .cup { color: var(--ink); }
@media (hover: hover) and (pointer: fine) { .bmc.menu:hover { text-decoration-color: var(--ink); } }

/* In the footer on the mat: small outlined cream pill. */
.bmc.foot {
  min-height: 36px; padding: 0 14px 0 11px;
  border: 1.5px solid var(--mat-grid-strong); color: var(--cream); font-size: .9rem;
}
.bmc.foot .cup { color: var(--pink-text); }
.bmc.foot:focus-visible { outline-color: var(--pink); }
@media (hover: hover) and (pointer: fine) {
  .bmc.foot:hover { background: #ffffff14; border-color: var(--cream); }
}
</style>
