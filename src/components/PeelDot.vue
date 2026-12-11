<script setup>
// The full stop in the "peel." wordmark: a pink die-cut sticker dot with its edge peeling back.
// Sized in em, so it scales with the text it sits next to.
import { useId } from 'vue';
const id = useId();
</script>

<template>
  <svg class="peel-dot" viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <linearGradient :id="`${id}u`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fff" />
        <stop offset="1" stop-color="#ffc2da" />
      </linearGradient>
      <filter :id="`${id}s`" x="-40%" y="-40%" width="180%" height="180%">
        <feDropShadow dx="-1" dy="1.5" stdDeviation="1.4" flood-color="#000" flood-opacity=".35" />
      </filter>
    </defs>
    <path d="M32 4a28 28 0 0 1 27 21L25 59A28 28 0 0 1 32 4z" fill="#fff" />
    <path d="M32 9a23 23 0 0 1 22 17L27 53.5A23 23 0 0 1 32 9z" fill="#ff5a9e" />
    <path d="M59 25 25 59c-2-14 6-26 18-31 6-2.5 11-3.5 16-3z" :fill="`url(#${id}u)`" :filter="`url(#${id}s)`" />
  </svg>
</template>

<style scoped>
.peel-dot { display: inline-block; width: .62em; height: .62em; margin-left: .04em; overflow: visible; flex: none; }
</style>
