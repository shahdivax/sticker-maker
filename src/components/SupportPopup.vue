<script setup>
// Small, non-blocking support card shown right after a conversion finishes.
// Desktop: compact floating card bottom-left, clear of the tool sheet on the right.
// Phones: compact bottom card with safe-area spacing; docks to the top instead if the bottom spot would cover download/share buttons.
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue';

const props = defineProps({
  open: { type: Boolean, default: false },
  tick: { type: Number, default: 0 }, // bumps on every finished conversion so the card re-shows and replays its entrance
});
const emit = defineEmits(['close']);

const card = ref(null);
const atTop = ref(false);

const onKey = (e) => { if (e.key === 'Escape' && props.open) emit('close'); };

const overlaps = (a, b) => a.bottom > b.top - 8 && a.top < b.bottom + 8 && a.right > b.left && a.left < b.right;

// Keep the primary actions reachable. Work out where the card sits at the bottom; if a visible download/share
// button is there, move the card to the top of the screen when that spot is clear.
async function place() {
  atTop.value = false;
  await nextTick();
  if (!props.open || !card.value || !matchMedia('(max-width: 640px)').matches) return;
  const c = card.value.getBoundingClientRect();
  const gap = 12;
  const bottomSpot = { left: c.left, right: c.right, bottom: innerHeight - gap, top: innerHeight - gap - c.height };
  const topSpot = { left: c.left, right: c.right, top: gap, bottom: gap + c.height };
  const targets = [...document.querySelectorAll('.result .actions .btn, .x-tool .quality')]
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.height && r.bottom > 0 && r.top < innerHeight);
  if (targets.some((r) => overlaps(r, bottomSpot)) && !targets.some((r) => overlaps(r, topSpot))) atTop.value = true;
}
let timer;
const schedule = () => { clearTimeout(timer); timer = setTimeout(place, 200); };
watch(() => [props.open, props.tick], async ([open]) => {
  if (!open) return;
  // Wait for the result step to render and for the page to scroll it into view.
  await nextTick();
  setTimeout(place, 500);
}, { immediate: true });
onMounted(() => {
  addEventListener('keydown', onKey);
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
});
onUnmounted(() => {
  removeEventListener('keydown', onKey);
  removeEventListener('scroll', schedule);
  removeEventListener('resize', schedule);
  clearTimeout(timer);
});
</script>

<template>
  <Teleport to="body">
    <Transition name="support">
      <aside
        v-if="open" :key="tick" ref="card" class="support" :class="{ 'at-top': atTop }"
        role="status" aria-live="polite" aria-label="Support peel."
      >
        <button class="support-close" type="button" aria-label="Dismiss" @click="emit('close')">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" /></svg>
        </button>
        <div class="support-head">
          <span class="support-mark" aria-hidden="true">p.</span>
          <p class="support-title">Built solo, free for everyone</p>
        </div>
        <p class="support-body">I built peel. on my own and keep it free with no ads. Even the smallest coffee genuinely helps cover costs and keep it available all the time.</p>
        <a class="support-cta" href="https://buymeacoffee.com/divax12345m" target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 8h13v6.5A4.5 4.5 0 0 1 12.5 19h-4A4.5 4.5 0 0 1 4 14.5V8Z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
            <path d="M17 10h1.6a2.6 2.6 0 0 1 0 5.2H17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
            <path d="M8 2.8c-.7.9-.7 1.8 0 2.7M12 2.8c-.7.9-.7 1.8 0 2.7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".7" />
          </svg>
          Buy me a coffee
          <span class="sr-only">(opens in a new tab)</span>
        </a>
      </aside>
    </Transition>
  </Teleport>
</template>

<style scoped>
.support {
  position: fixed; z-index: 20; left: 20px; bottom: 20px;
  width: min(340px, calc(100vw - 40px));
  padding: 16px 18px 18px; border: 2px solid var(--ink); border-radius: 22px;
  background: var(--paper); color: var(--ink);
  box-shadow: 0 4px 0 var(--ink), 0 18px 40px -12px #00000080;
}
.support-close {
  position: absolute; top: 8px; right: 8px; display: grid; place-items: center; width: 36px; height: 36px;
  border: 0; border-radius: 50%; background: transparent; color: var(--muted); cursor: pointer;
}
.support-close svg { width: 18px; height: 18px; }
.support-close:active { background: var(--paper-2); }
@media (hover: hover) and (pointer: fine) { .support-close:hover { background: var(--paper-2); color: var(--ink); } }

.support-head { display: flex; align-items: center; gap: 10px; padding-right: 32px; }
.support-mark {
  flex: none; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 9px; rotate: -8deg;
  background: var(--pink); color: var(--ink); font-weight: 800; font-size: .85rem; box-shadow: 0 0 0 2px var(--ink);
}
.support-title { margin: 0; font-weight: 800; font-size: 1.05rem; letter-spacing: -.02em; line-height: 1.2; }
.support-body { margin: 10px 0 14px; color: var(--muted); font-size: .93rem; line-height: 1.45; text-wrap: pretty; }

.support-cta {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 42px; padding: 0 18px 0 14px;
  border: 2px solid var(--ink); border-radius: 999px; background: var(--pink); color: var(--ink);
  font-weight: 700; font-size: .95rem; text-decoration: none; box-shadow: 0 3px 0 var(--ink);
  transition: transform 140ms var(--ease-out), box-shadow 140ms var(--ease-out);
}
.support-cta svg { width: 18px; height: 18px; }
.support-cta:active { transform: translateY(3px); box-shadow: 0 0 0 var(--ink); }
@media (hover: hover) and (pointer: fine) { .support-cta:hover { transform: translateY(-1px); box-shadow: 0 4px 0 var(--ink); } }

.support-enter-active { transition: opacity 260ms var(--ease-out), transform 320ms var(--ease-out); }
.support-leave-active { transition: opacity 160ms ease-in, transform 160ms ease-in; }
.support-enter-from, .support-leave-to { opacity: 0; transform: translateY(14px); }

@media (max-width: 640px) {
  .support {
    right: 12px; left: 12px; width: auto;
    bottom: max(12px, env(safe-area-inset-bottom));
    padding: 14px; border-radius: 20px;
  }
  .support-title { font-size: 1rem; }
  .support-body { margin: 8px 0 12px; font-size: .9rem; }
  .support.at-top { bottom: auto; top: max(12px, env(safe-area-inset-top)); }
  .support.at-top.support-enter-from, .support.at-top.support-leave-to { transform: translateY(-14px); }
}
</style>
