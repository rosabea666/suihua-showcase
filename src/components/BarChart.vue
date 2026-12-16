<script setup>
import { computed } from 'vue'

const props = defineProps({
  items: { type: Array, required: true },
})

const max = computed(() => Math.max(1, ...props.items.map((item) => item.count)))
</script>

<template>
  <ul class="bar-chart">
    <li
      v-for="(item, index) in items"
      :key="item.id"
      class="bar-chart__row"
      :style="{ '--bar-index': index }"
    >
      <span class="bar-chart__label">{{ item.name }}</span>
      <span class="bar-chart__track">
        <span
          class="bar-chart__bar"
          :class="`bar-chart__bar--${item.accent}`"
          :style="{ width: `${(item.count / max) * 100}%` }"
        ></span>
      </span>
      <span class="bar-chart__value">{{ item.count }} 支</span>
    </li>
  </ul>
</template>

<style scoped>
.bar-chart {
  display: grid;
  gap: var(--space-2);
}

.bar-chart__row {
  display: grid;
  grid-template-columns: 6em 1fr 4em;
  align-items: center;
  gap: var(--space-3);
}

.bar-chart__label {
  font-size: var(--fs-16);
}

.bar-chart__track {
  height: 10px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--bg-paper-alt);
}

.bar-chart__bar {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: var(--ink);
  transform-origin: left center;
  transition: width 360ms var(--ease);
}

.bar-chart.reveal-ready .bar-chart__bar {
  transform: scaleX(0);
}

.bar-chart.is-revealed .bar-chart__bar {
  animation: bar-grow 680ms var(--ease) both;
  animation-delay: calc(90ms + var(--bar-index) * 55ms);
}

.bar-chart__bar--red {
  background: var(--color-crimson);
}

.bar-chart__bar--gold {
  background: var(--color-gold);
}

.bar-chart__bar--ink {
  background: var(--ink);
}

.bar-chart__value {
  font-family: var(--font-serif);
  font-size: var(--fs-16);
  text-align: right;
}

@keyframes bar-grow {
  from {
    opacity: 0.45;
    transform: scaleX(0);
  }

  to {
    opacity: 1;
    transform: scaleX(1);
  }
}
</style>
