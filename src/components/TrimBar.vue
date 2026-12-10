<script setup>
// A timeline with a draggable window: drag either edge to resize, drag the middle to move it.
// Each edge is a keyboard slider too (arrows ±0.1 s, Shift+arrows ±1 s).
import { ref, computed } from 'vue';

const props = defineProps({
  duration: { type: Number, required: true },
  max: { type: Number, required: true },      // longest allowed window, seconds
  min: { type: Number, default: 0.3 },
  playhead: { type: Number, default: null },  // seconds, or null to hide
});
const start = defineModel('start', { type: Number, required: true });
const end = defineModel('end', { type: Number, required: true });

const track = ref(null);
const pct = (t) => `${(t / props.duration) * 100}%`;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const len = computed(() => end.value - start.value);

function setStart(t) {
  start.value = clamp(t, Math.max(0, end.value - props.max), end.value - props.min);
}
function setEnd(t) {
  end.value = clamp(t, start.value + props.min, Math.min(props.duration, start.value + props.max));
}
function move(t) {
  const l = len.value;
  start.value = clamp(t, 0, props.duration - l);
  end.value = start.value + l;
}

let drag = null; // { part, grabOffset }
function timeAt(e) {
  const r = track.value.getBoundingClientRect();
  return clamp((e.clientX - r.left) / r.width, 0, 1) * props.duration;
}
function down(part, e) {
  e.currentTarget.setPointerCapture(e.pointerId);
  drag = { part, grabOffset: timeAt(e) - start.value };
}
function moveDrag(e) {
  if (!drag) return;
  const t = timeAt(e);
  if (drag.part === 'start') setStart(t);
  else if (drag.part === 'end') setEnd(t);
  else move(t - drag.grabOffset);
}
const up = () => (drag = null);

function key(part, e) {
  const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
  if (!step) return;
  e.preventDefault();
  const d = step * (e.shiftKey ? 1 : 0.1);
  if (part === 'start') setStart(start.value + d);
  else setEnd(end.value + d);
}
</script>

<template>
  <div class="trim">
    <div ref="track" class="track" @pointermove="moveDrag" @pointerup="up" @pointercancel="up">
      <div class="window" :style="{ left: pct(start), width: pct(len) }" @pointerdown.self="down('window', $event)">
        <span
          class="edge start" role="slider" tabindex="0" aria-label="Start"
          :aria-valuemin="0" :aria-valuemax="duration" :aria-valuenow="start.toFixed(2)" :aria-valuetext="`${start.toFixed(1)} seconds`"
          @pointerdown.stop="down('start', $event)" @keydown="key('start', $event)"
        />
        <span
          class="edge end" role="slider" tabindex="0" aria-label="End"
          :aria-valuemin="0" :aria-valuemax="duration" :aria-valuenow="end.toFixed(2)" :aria-valuetext="`${end.toFixed(1)} seconds`"
          @pointerdown.stop="down('end', $event)" @keydown="key('end', $event)"
        />
      </div>
      <div v-if="playhead != null" class="playhead" :style="{ left: pct(playhead) }" />
    </div>
    <div class="readout">
      <span>{{ start.toFixed(1) }}s</span>
      <b>{{ len.toFixed(1) }}s of {{ Math.min(max, duration).toFixed(1) }}s max</b>
      <span>{{ end.toFixed(1) }}s</span>
    </div>
  </div>
</template>

<style scoped>
.track {
  position: relative; height: 52px; border-radius: 14px; touch-action: none; user-select: none;
  background: repeating-linear-gradient(90deg, var(--line) 0 2px, transparent 2px 10px), var(--white);
  box-shadow: inset 0 0 0 1.5px var(--line);
}
.window {
  position: absolute; top: 0; bottom: 0; cursor: grab;
  background: color-mix(in srgb, var(--sun) 45%, transparent);
  border: 3px solid var(--sun); border-radius: 14px;
}
.window:active { cursor: grabbing; }
.edge {
  position: absolute; top: 50%; width: 22px; height: 44px; margin-top: -22px; cursor: ew-resize;
  border-radius: 8px; background: var(--sun); touch-action: none;
}
.edge::after { content: ''; position: absolute; inset: 12px 9px; border-radius: 2px; background: #1f1a3866; }
.edge.start { left: -14px; }
.edge.end { right: -14px; }
.edge:focus-visible { outline-offset: 1px; }
.playhead { position: absolute; top: 6px; bottom: 6px; width: 2px; margin-left: -1px; background: var(--ink); pointer-events: none; }
.readout { display: flex; justify-content: space-between; margin-top: 8px; font-size: .9rem; color: var(--muted); font-variant-numeric: tabular-nums; }
.readout b { color: var(--ink); font-weight: 650; }
</style>
