<script setup>
// Native radio buttons styled as a pill switch, so arrow keys and screen readers work for free.
import { useId } from 'vue';

defineProps({
  options: { type: Array, required: true }, // [{ value, label }]
  label: { type: String, required: true },
});
const model = defineModel();
const name = useId();
</script>

<template>
  <fieldset class="seg">
    <legend class="sr-only">{{ label }}</legend>
    <label v-for="o in options" :key="o.value" :class="{ on: model === o.value }">
      <input v-model="model" type="radio" :name="name" :value="o.value" class="sr-only">
      <span>{{ o.label }}</span>
    </label>
  </fieldset>
</template>

<style scoped>
.seg {
  display: inline-flex; gap: 2px; margin: 0; padding: 4px; min-width: 0;
  border: 2px solid var(--edge); border-radius: 999px; background: var(--paper);
}
label {
  display: grid; place-items: center; min-height: 40px; padding: 0 16px; border-radius: 999px;
  font-weight: 650; color: var(--muted); cursor: pointer; white-space: nowrap; user-select: none;
  transition: background-color 150ms, color 150ms;
}
label.on { background: var(--ink); color: var(--pink); }
label:has(input:focus-visible) { outline: 3px solid var(--focus); outline-offset: 2px; }
@media (hover: hover) and (pointer: fine) { label:not(.on):hover { color: var(--ink); } }
</style>
