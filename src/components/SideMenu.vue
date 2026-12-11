<script setup>
// The side menu: a native <dialog>, so focus is trapped inside, Esc closes it, and the page behind is inert.
import { ref } from 'vue';
import CoffeeLink from './CoffeeLink.vue';

defineProps({
  current: { type: String, required: true },
  tools: { type: Array, required: true }, // [{ id, href, label, blurb, icon, tone }]
});
const emit = defineEmits(['navigate']);
const dialog = ref(null);
const open = ref(false);

const show = () => { dialog.value.showModal(); open.value = true; };
const hide = () => dialog.value.close();
// A click that lands on the dialog itself (not its panel) is a click on the backdrop.
const onClick = (e) => { if (e.target === dialog.value) hide(); };
</script>

<template>
  <button class="menu-btn" type="button" aria-haspopup="dialog" :aria-expanded="open" @click="show">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" /></svg>
    Tools
  </button>

  <dialog ref="dialog" class="drawer" aria-labelledby="menu-title" @close="open = false" @click="onClick">
    <div class="panel">
      <div class="top">
        <h2 id="menu-title">Tools</h2>
        <button class="close" type="button" aria-label="Close menu" @click="hide">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" /></svg>
        </button>
      </div>
      <nav aria-label="Tools">
        <ul>
          <li v-for="t in tools" :key="t.id">
            <a :href="t.href" :aria-current="current === t.id ? 'page' : null" @click.prevent="hide(); emit('navigate', t.id)">
              <span class="icon" :class="t.tone" aria-hidden="true">{{ t.icon }}</span>
              <span class="words"><b>{{ t.label }}</b><span>{{ t.blurb }}</span></span>
            </a>
          </li>
        </ul>
      </nav>
      <div class="foot">
        <CoffeeLink variant="menu" />
        <p>Free, no account, nothing saved.</p>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.menu-btn {
  display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 16px 0 12px;
  border: 2px solid var(--cream); border-radius: 999px; background: transparent; color: var(--cream);
  font-weight: 700; cursor: pointer; transition: background-color .15s, color .15s;
}
.menu-btn svg { width: 22px; height: 22px; }
.menu-btn:focus-visible { outline-color: var(--pink); }
.menu-btn:active { transform: scale(.97); }
@media (hover: hover) and (pointer: fine) { .menu-btn:hover { background: var(--cream); color: var(--mat); } }

.drawer {
  margin: 0; padding: 0; border: 0; background: none; max-width: none; max-height: none;
  width: 100%; height: 100dvh; inset: 0;
}
.drawer::backdrop { background: #0d1f18b3; animation: fade 200ms ease-out; }
.panel {
  display: flex; flex-direction: column; gap: 8px;
  width: min(360px, 88vw); height: 100%; overflow-y: auto; overscroll-behavior: contain;
  padding: max(18px, env(safe-area-inset-top)) 18px max(18px, env(safe-area-inset-bottom)) max(18px, env(safe-area-inset-left));
  background: var(--paper); color: var(--ink); border-radius: 0 26px 26px 0; box-shadow: 20px 0 60px #00000059;
  animation: slide 260ms var(--ease-out);
}
@keyframes slide { from { transform: translateX(-100%); } }
@keyframes fade { from { opacity: 0; } }

.top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
h2 { margin: 0; font-size: 1.5rem; font-weight: 800; letter-spacing: -.02em; }
.close {
  display: grid; place-items: center; width: 44px; height: 44px; border: 2px solid var(--ink); border-radius: 50%;
  background: var(--paper); cursor: pointer;
}
.close svg { width: 20px; height: 20px; }

ul { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
a {
  display: flex; align-items: center; gap: 14px; padding: 14px; border-radius: 18px;
  color: inherit; text-decoration: none; border: 2px solid transparent; transition: background-color .15s;
}
a[aria-current='page'] { background: var(--paper-2); border-color: var(--ink); }
@media (hover: hover) and (pointer: fine) { a:hover { background: var(--paper-2); } }
.icon {
  flex: none; display: grid; place-items: center; width: 46px; height: 46px; border-radius: 14px; rotate: -6deg;
  font-size: 1.3rem; font-weight: 800; color: var(--ink); box-shadow: 0 0 0 3px var(--die), 0 6px 12px -4px #00000040;
}
.icon.pink { background: var(--pink); } .icon.sky { background: var(--sky); }
.words { display: grid; line-height: 1.3; }
.words b { font-size: 1.05rem; }
.words span { color: var(--muted); font-size: .9rem; }
.foot { display: grid; justify-items: start; gap: 4px; margin: auto 0 0; padding-top: 16px; border-top: 2px dashed var(--cut); }
.foot p { margin: 0; color: var(--muted); font-size: .88rem; }
</style>
