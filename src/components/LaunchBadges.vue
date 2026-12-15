<script setup>
// Launch badges for Product Hunt and Peerlist. Copies of the official badge SVGs live in public/badges
// (the Peerlist one had its 2048px logo shrunk to 128px, same look, ~4x smaller).
</script>

<template>
  <nav class="launches" aria-label="peel. on launch sites">
    <a href="https://www.producthunt.com/posts/peel-10?utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-peel" target="_blank" rel="noopener noreferrer">
      <img src="/badges/product-hunt.svg" width="250" height="54" alt="peel. – Featured on Product Hunt" decoding="async">
    </a>
    <a href="https://peerlist.io/divaxshah/project/peel--animated-whatsapp-sticker-maker" target="_blank" rel="noopener noreferrer">
      <img src="/badges/peerlist.svg" width="245" height="72" alt="peel. – Live on Peerlist Launchpad" decoding="async">
    </a>
  </nav>
</template>

<style scoped>
.launches { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 16px; }
.launches a { display: block; line-height: 0; border-radius: 10px; transition: transform 160ms var(--ease-out); }
.launches a:active { transform: scale(.97); }
@media (hover: hover) and (pointer: fine) { .launches a:hover { transform: rotate(-1.5deg) scale(1.02); } }
.launches a:focus-visible { outline: 2px solid var(--pink); outline-offset: 3px; }
.launches img { display: block; width: auto; height: 44px; }
@media (max-width: 560px) { .launches { gap: 8px; margin-top: 12px; } .launches img { height: 38px; } }
</style>
