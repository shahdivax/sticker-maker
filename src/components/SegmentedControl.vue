<script setup>
defineProps({ options: { type: Array, required: true } }); // [{ value, label }]
const model = defineModel();
</script>

<template>
  <div class="seg">
    <button
      v-for="o in options" :key="o.value" type="button"
      :class="{ on: model === o.value }" @click="model = o.value"
    >{{ o.label }}</button>
  </div>
</template>

<style scoped>
.seg { display: inline-flex; border: 1px solid #8886; border-radius: 8px; overflow: hidden; }
.seg button { border-radius: 0; background: none; color: inherit; font-weight: 400; padding: 6px 12px; }
.seg button.on { background: var(--accent); color: #000; }
</style>
