<script setup>
// Always-visible sponsor row. Filled slots show a sponsor; open slots show "+" and ask brands to DM on X.
// To add a sponsor, put an entry in SPONSORS: { name, line, href, logo } where logo is an image path in public/.
import { ref } from 'vue';

const SLOTS = 3;
const SPONSORS = [
  // { name: 'Acme', line: 'Short videos, made easy.', href: 'https://acme.com', logo: '/sponsors/acme.png' },
];
const HANDLE = 'divax_shah_';

const slots = Array.from({ length: SLOTS }, (_, i) => SPONSORS[i] ?? null);
const dialog = ref(null);
const open = () => dialog.value.showModal();
const close = () => dialog.value.close();
const onClick = (e) => { if (e.target === dialog.value) close(); };
</script>

<template>
  <section class="sponsors on-mat" aria-labelledby="sponsors-title">
    <div class="head">
      <h2 id="sponsors-title">Sponsors</h2>
      <span v-if="slots.includes(null)" class="open-count">{{ slots.filter((s) => !s).length }} spots open</span>
    </div>
    <ul class="grid">
      <li v-for="(s, i) in slots" :key="i">
        <a v-if="s" class="slot filled" :href="s.href" target="_blank" rel="sponsored noopener noreferrer">
          <img :src="s.logo" alt="" class="logo">
          <b>{{ s.name }}</b>
          <span>{{ s.line }}</span>
          <span class="sr-only">(sponsor, opens in a new tab)</span>
        </a>
        <button v-else class="slot empty" type="button" aria-haspopup="dialog" @click="open">
          <span class="plus" aria-hidden="true">+</span>
          <b>Your brand here</b>
          <span>Sponsor this spot</span>
        </button>
      </li>
    </ul>
  </section>

  <dialog ref="dialog" class="ask" aria-labelledby="ask-title" @click="onClick">
    <div class="box">
      <button class="close" type="button" aria-label="Close" @click="close">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" /></svg>
      </button>
      <span class="plus big" aria-hidden="true">+</span>
      <h2 id="ask-title">Put your brand on peel.</h2>
      <p>Your logo, name and a link, shown on every page of the sticker maker and the X video downloader. One of {{ SLOTS }} spots.</p>
      <a class="btn x" :href="`https://x.com/${HANDLE}`" target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.8 3h3.1l-6.8 7.8 8 10.2h-6.3l-4.9-6.4L5.3 21H2.2l7.3-8.3L1.8 3h6.4l4.4 5.9L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z" fill="currentColor" /></svg>
        DM @{{ HANDLE }} on X
        <span class="sr-only">(opens in a new tab)</span>
      </a>
      <p class="small">Tell me your brand and how long you'd like the spot. I'll reply with the price.</p>
    </div>
  </dialog>
</template>

<style scoped>
.sponsors { grid-area: sponsors; }
.head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 10px; }
h2 { margin: 0; font-size: 1rem; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: var(--mat-muted); }
.open-count { font-size: .85rem; font-weight: 650; color: var(--pink-text); }

.grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin: 0; padding: 0; list-style: none; }
.slot {
  display: grid; justify-items: center; align-content: center; gap: 2px; width: 100%; min-height: 112px; padding: 12px 8px;
  border-radius: 18px; text-align: center; text-decoration: none; font: inherit; cursor: pointer;
  transition: transform 160ms var(--ease-out), background-color .15s, border-color .15s;
}
.slot b { font-size: .95rem; font-weight: 800; line-height: 1.2; }
.slot span { font-size: .78rem; line-height: 1.3; }
.slot:active { transform: scale(.97); }

.filled { background: var(--paper); color: var(--ink); box-shadow: var(--shadow-sticker); }
.filled span { color: var(--muted); }
.logo { width: 40px; height: 40px; border-radius: 10px; object-fit: contain; margin-bottom: 4px; }

.empty { background: #ffffff0d; border: 2px dashed #ffffff59; color: var(--cream); }
.empty span:not(.plus) { color: var(--mat-muted); }
.slot .plus, .plus {
  display: grid; place-items: center; width: 34px; height: 34px; margin-bottom: 6px; border-radius: 50%;
  background: var(--pink); color: var(--ink); font-size: 1.5rem; font-weight: 800; line-height: 1;
  box-shadow: 0 0 0 3px var(--die);
}
@media (hover: hover) and (pointer: fine) {
  .empty:hover { background: #ffffff1a; border-color: var(--pink); transform: rotate(-1.5deg); }
  .filled:hover { transform: rotate(-1.5deg) scale(1.02); }
}
@media (max-width: 380px) { .slot b { font-size: .85rem; } .slot span { font-size: .72rem; } }

.ask { width: min(420px, calc(100% - 32px)); padding: 0; border: 0; border-radius: 26px; background: var(--paper); color: var(--ink); box-shadow: 0 30px 80px #00000080; }
.ask::backdrop { background: #0d1f18b3; }
.ask[open] { animation: pop 240ms var(--ease-out); }
@keyframes pop { from { opacity: 0; transform: translateY(12px) scale(.97); } }
.box { position: relative; display: grid; justify-items: center; gap: 10px; padding: 28px 22px 22px; text-align: center; }
.box h2 { color: var(--ink); text-transform: none; letter-spacing: -.02em; font-size: 1.4rem; }
.box p { margin: 0; color: var(--muted); }
.box .small { font-size: .85rem; }
.plus.big { width: 52px; height: 52px; font-size: 2rem; rotate: -8deg; margin: 0; }
.btn.x { width: 100%; margin-top: 6px; background: var(--ink); color: var(--paper); }
.btn.x svg { width: 18px; height: 18px; }
.close {
  position: absolute; top: 12px; right: 12px; display: grid; place-items: center; width: 40px; height: 40px;
  border: 2px solid var(--ink); border-radius: 50%; background: var(--paper); color: var(--ink); cursor: pointer;
}
.close svg { width: 18px; height: 18px; }
</style>
