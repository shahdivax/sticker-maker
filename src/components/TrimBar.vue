<script setup>
// A ruler with a draggable window: drag either edge to resize, drag the middle to move it.
// Each edge is a keyboard slider too (arrows ±0.1 s, Shift+arrows ±1 s, Home/End).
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
const dragging = ref(null); // 'start' | 'end' | 'window' | null
const pct = (t) => `${(t / props.duration) * 100}%`;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const len = computed(() => end.value - start.value);

// One tick per second, labelled when there's room.
const ticks = computed(() => {
  const n = Math.floor(props.duration);
  const every = props.duration > 20 ? 5 : props.duration > 8 ? 2 : 1;
  return Array.from({ length: n + 1 }, (_, s) => ({ s, label: s % every === 0 }));
});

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

let grabOffset = 0;
function timeAt(e) {
  const r = track.value.getBoundingClientRect();
  return clamp((e.clientX - r.left) / r.width, 0, 1) * props.duration;
}
function down(part, e) {
  if (dragging.value) return; // ignore a second finger
  track.value.setPointerCapture(e.pointerId);
  dragging.value = part;
  grabOffset = timeAt(e) - start.value;
}
function onMove(e) {
  if (!dragging.value) return;
  const t = timeAt(e);
  if (dragging.value === 'start') setStart(t);
  else if (dragging.value === 'end') setEnd(t);
  else move(t - grabOffset);
}
const up = () => (dragging.value = null);

function key(part, e) {
  const set = part === 'start' ? setStart : setEnd;
  const now = part === 'start' ? start.value : end.value;
  const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
  if (step) set(now + step * (e.shiftKey ? 1 : 0.1));
  else if (e.key === 'Home') set(0);
  else if (e.key === 'End') set(props.duration);
  else return;
  e.preventDefault();
}
const fmt = (t) => `${t.toFixed(1)} seconds`;
</script>

<template>
  <div class="trim">
    <div
      ref="track" class="track" :class="{ grabbing: !!dragging }"
      @pointermove="onMove" @pointerup="up" @pointercancel="up"
    >
      <div class="ruler" aria-hidden="true">
        <span v-for="t in ticks" :key="t.s" class="tick" :class="{ big: t.label }" :style="{ left: pct(t.s) }">
          <i v-if="t.label">{{ t.s }}</i>
        </span>
      </div>
      <div class="shade" :style="{ width: pct(start) }" aria-hidden="true" />
      <div class="shade right" :style="{ left: pct(end) }" aria-hidden="true" />
      <div class="window" :style="{ left: pct(start), width: pct(len) }" @pointerdown.self="down('window', $event)">
        <span
          class="edge start" role="slider" tabindex="0" aria-label="Start of sticker"
          :aria-valuemin="0" :aria-valuemax="+duration.toFixed(2)" :aria-valuenow="+start.toFixed(2)" :aria-valuetext="fmt(start)"
          @pointerdown.stop="down('start', $event)" @keydown="key('start', $event)"
        />
        <span
          class="edge end" role="slider" tabindex="0" aria-label="End of sticker"
          :aria-valuemin="0" :aria-valuemax="+duration.toFixed(2)" :aria-valuenow="+end.toFixed(2)" :aria-valuetext="fmt(end)"
          @pointerdown.stop="down('end', $event)" @keydown="key('end', $event)"
        />
      </div>
      <div v-if="playhead != null" class="playhead" :style="{ left: pct(playhead) }" aria-hidden="true" />
    </div>
    <p class="readout">
      <span>Keeping <b>{{ len.toFixed(1) }} s</b>, from {{ start.toFixed(1) }} s to {{ end.toFixed(1) }} s.</span>
      <span class="muted">Max {{ max }} s.</span>
    </p>
  </div>
</template>

<style scoped>
.trim { padding: 0 14px; } /* room for the handles, which hang past the window */
.track {
  position: relative; height: 64px; border-radius: 14px; touch-action: none; user-select: none;
  background: var(--paper-2); border: 2px solid var(--edge);
}
.track.grabbing { cursor: grabbing; }

.ruler { position: absolute; inset: 0; overflow: hidden; border-radius: 12px; }
/* Each tick spans the track: number at the top, line at the bottom. The playhead sits between them. */
.tick { position: absolute; top: 0; bottom: 0; width: 0; }
.tick::after { content: ''; position: absolute; bottom: 0; left: -.75px; width: 1.5px; height: 10px; background: var(--edge); }
.tick.big::after { height: 16px; background: var(--ink); }
.tick i { position: absolute; top: 3px; left: 4px; font-style: normal; font-size: .75rem; font-weight: 650; line-height: 1; color: var(--muted); font-variant-numeric: tabular-nums; }

.shade { position: absolute; top: 0; bottom: 0; left: 0; background: #1a171426; border-radius: 12px 0 0 12px; pointer-events: none; }
.shade.right { right: 0; width: auto; border-radius: 0 12px 12px 0; }

.window {
  position: absolute; top: -6px; bottom: -6px; cursor: grab; min-width: 4px;
  background: #ff5a9e40; border: 3px solid var(--ink); border-radius: 12px;
  box-shadow: 0 0 0 3px var(--pink);
}
.grabbing .window { cursor: grabbing; }
.edge {
  position: absolute; top: 50%; width: 26px; height: 52px; translate: 0 -50%; cursor: ew-resize;
  border-radius: 9px; background: var(--pink); border: 3px solid var(--ink); touch-action: none;
}
/* bigger invisible hit area for fingers */
.edge::before { content: ''; position: absolute; inset: -10px -12px; }
.edge::after { content: ''; position: absolute; left: 50%; top: 13px; bottom: 13px; width: 3px; translate: -50% 0; border-radius: 2px; background: var(--ink); }
.edge.start { left: -16px; }
.edge.end { right: -16px; }
.edge:focus-visible { outline: 3px solid var(--focus); outline-offset: 3px; }
.playhead { position: absolute; top: 18px; bottom: 18px; width: 3px; margin-left: -1.5px; border-radius: 2px; background: var(--ink); pointer-events: none; }

.readout { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 4px 12px; margin: 14px -14px 0; font-variant-numeric: tabular-nums; }
.readout b { font-weight: 800; }
</style>
