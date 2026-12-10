<script setup>
defineProps({ n: { type: Number, required: true }, title: { type: String, required: true } });
</script>

<template>
  <section class="step">
    <h2><span class="n" aria-hidden="true">{{ n }}</span>{{ title }}</h2>
    <slot />
  </section>
</template>

<style scoped>
.step { padding: 22px 0 26px; border-top: 1.5px dashed var(--line); }
h2 { display: flex; align-items: center; gap: 12px; margin: 0 0 16px; font-size: 1.3rem; font-weight: 700; letter-spacing: -.01em; }
.n {
  display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%;
  background: var(--sun); color: #1f1a38; font-size: 1rem; font-weight: 800;
}
</style>
