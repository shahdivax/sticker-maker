<script setup>
defineProps({ options: { type: Array, required: true } }); // [{ value, label }]
const model = defineModel();
</script>

<template>
  <div class="seg" role="radiogroup">
    <button
      v-for="o in options" :key="o.value" type="button" role="radio"
      :aria-checked="model === o.value" :class="{ on: model === o.value }" @click="model = o.value"
    >{{ o.label }}</button>
  </div>
</template>

<style scoped>
.seg { display: inline-flex; padding: 4px; border-radius: 999px; background: var(--white); box-shadow: inset 0 0 0 1.5px var(--line); }
.seg button {
  min-height: 38px; padding: 0 18px; border: 0; border-radius: 999px; background: none;
  font-weight: 550; cursor: pointer; transition: background-color .15s, color .15s;
}
.seg button.on { background: var(--ink); color: var(--paper); }
</style>
