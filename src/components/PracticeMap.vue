<script setup>
import { ref } from 'vue'
import { useSiteData } from '../composables/useSiteData.js'
import { useFilters } from '../composables/useFilters.js'

const { map, meta } = useSiteData()
const hoveredDistrict = ref('')
const {
  selectedDistrict,
  selectedSiteId,
  districtCounts: counts,
  districtSites,
  selectDistrict,
  selectSite,
} = useFilters()
</script>

<template>
  <div class="practice-map">
    <svg class="practice-map__svg" :viewBox="map.viewBox" role="img" aria-label="绥化市实践点位示意图">
      <g class="practice-map__districts">
        <path
          v-for="(district, index) in map.districts"
          :key="district.name"
          class="practice-map__district"
          :class="{
            'is-selected': district.name === selectedDistrict,
            'is-empty': !counts.get(district.name),
          }"
          :d="district.d"
          :style="{ '--map-index': index }"
          fill-rule="evenodd"
          role="button"
          tabindex="0"
          :aria-label="`${district.name}，${counts.get(district.name) ?? 0} 个点位`"
          :aria-pressed="district.name === selectedDistrict"
          @click="selectDistrict(district.name)"
          @keydown.enter.prevent="selectDistrict(district.name)"
          @keydown.space.prevent="selectDistrict(district.name)"
          @mouseenter="hoveredDistrict = district.name"
          @mouseleave="hoveredDistrict = ''"
          @focus="hoveredDistrict = district.name"
          @blur="hoveredDistrict = ''"
        />
      </g>

      <g class="practice-map__badges" aria-hidden="true">
        <g
          v-for="(district, index) in map.districts"
          :key="district.name"
          class="practice-map__badge"
          :class="{
            'is-selected': district.name === selectedDistrict,
            'is-empty': !counts.get(district.name),
            'is-hovered': district.name === hoveredDistrict,
          }"
          :style="{ '--map-index': index }"
          :transform="`translate(${district.labelX} ${district.labelY})`"
        >
          <text class="practice-map__label" text-anchor="middle" y="-10">{{ district.name }}</text>
          <g v-if="counts.get(district.name)" transform="translate(0 15)">
            <g :key="counts.get(district.name)" class="practice-map__count-badge">
              <circle class="practice-map__badge-bg" r="14" />
              <text class="practice-map__count" text-anchor="middle" y="6">
                {{ counts.get(district.name) }}
              </text>
            </g>
          </g>
        </g>
      </g>

      <g
        v-for="(site, index) in districtSites"
        :key="site.id"
        class="practice-map__site"
        :class="{ 'is-selected': site.id === selectedSiteId }"
        :style="{ '--site-index': index }"
        role="button"
        tabindex="0"
        :aria-label="site.name"
        :aria-pressed="site.id === selectedSiteId"
        @click="selectSite(site.id)"
        @keydown.enter.prevent="selectSite(site.id)"
        @keydown.space.prevent="selectSite(site.id)"
      >
        <circle class="practice-map__hit" :cx="site.x" :cy="site.y" r="26" />
        <g class="practice-map__marker">
          <circle
            v-if="site.id === selectedSiteId"
            class="practice-map__pulse"
            :cx="site.x"
            :cy="site.y"
            r="18"
          />
          <circle
            v-if="site.id === selectedSiteId"
            class="practice-map__ring"
            :cx="site.x"
            :cy="site.y"
            r="12"
          />
          <circle class="practice-map__dot" :cx="site.x" :cy="site.y" r="8" />
        </g>
      </g>
    </svg>
    <p class="practice-map__note">{{ meta.mapDisclaimer }}</p>
  </div>
</template>

<style scoped>
.practice-map {
  padding: var(--space-3) var(--space-4) var(--space-4);
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background:
    radial-gradient(circle at 18% 12%, rgba(194, 160, 90, 0.08), transparent 30%),
    linear-gradient(180deg, var(--color-white) 0%, #fdfcf9 100%);
  box-shadow: 0 22px 50px -42px rgba(31, 35, 40, 0.42);
}

.practice-map__svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}

.practice-map__district {
  fill: var(--bg-paper-alt);
  stroke: var(--color-white);
  stroke-width: 1.35;
  vector-effect: non-scaling-stroke;
  cursor: pointer;
  outline: none;
  transform-box: fill-box;
  transform-origin: center;
  animation: district-in 620ms var(--ease) backwards;
  animation-delay: calc(var(--map-index) * 34ms);
  transition:
    fill 260ms var(--ease),
    stroke 220ms var(--ease),
    stroke-width 220ms var(--ease),
    opacity 220ms var(--ease);
}

.practice-map__district:hover {
  fill: var(--map-district-hover);
}

.practice-map__district.is-empty {
  fill: var(--map-district-empty);
}

.practice-map__district.is-selected {
  fill: var(--color-crimson-soft);
  stroke: var(--color-crimson);
  stroke-width: 2.2;
}

.practice-map__district:focus-visible {
  stroke: var(--color-crimson);
  stroke-width: 3;
}

/* 标签和徽标不拦截点击，点到它们等同于点到区县 */
.practice-map__badge {
  pointer-events: none;
  animation: badge-in 480ms var(--ease) backwards;
  animation-delay: calc(150ms + var(--map-index) * 34ms);
}

.practice-map__label {
  fill: var(--text-main);
  font-family: var(--font-serif);
  font-size: 24px;
  paint-order: stroke fill;
  stroke: var(--color-white);
  stroke-width: 3px;
  stroke-linejoin: round;
  transition: fill 200ms var(--ease);
}

.practice-map__badge.is-empty .practice-map__label {
  fill: var(--text-muted);
}

.practice-map__badge.is-hovered .practice-map__label,
.practice-map__badge.is-selected .practice-map__label {
  fill: var(--color-crimson-deep);
}

.practice-map__count-badge {
  transform-box: fill-box;
  transform-origin: center;
  animation: count-pop 420ms var(--ease-spring) backwards;
  animation-delay: calc(240ms + var(--map-index) * 34ms);
}

.practice-map__badge-bg {
  fill: var(--color-white);
  stroke: var(--color-gold);
  stroke-width: 1.5;
  vector-effect: non-scaling-stroke;
  transition:
    fill 220ms var(--ease),
    stroke 220ms var(--ease);
}

.practice-map__badge.is-hovered .practice-map__badge-bg {
  stroke: var(--color-crimson);
}

.practice-map__badge.is-selected .practice-map__badge-bg {
  fill: var(--color-crimson);
  stroke: var(--color-crimson);
}

.practice-map__count {
  fill: var(--color-crimson);
  font-family: var(--font-serif);
  font-size: 18px;
  font-weight: var(--fw-semibold);
  transition: fill 220ms var(--ease);
}

.practice-map__badge.is-selected .practice-map__count {
  fill: var(--color-white);
}

.practice-map__site {
  cursor: pointer;
  outline: none;
}

.practice-map__hit {
  fill: transparent;
  pointer-events: all;
}

.practice-map__marker {
  pointer-events: none;
  transform-box: fill-box;
  transform-origin: center;
  animation: marker-in 480ms var(--ease-spring) backwards;
  animation-delay: calc(90ms + var(--site-index) * 70ms);
  transition: transform 220ms var(--ease);
}

.practice-map__site:hover .practice-map__marker,
.practice-map__site.is-selected .practice-map__marker {
  transform: scale(1.14);
}

.practice-map__site:focus-visible .practice-map__marker {
  transform: scale(1.25);
}

.practice-map__dot {
  fill: var(--color-crimson);
  stroke: var(--color-white);
  stroke-width: 2;
  vector-effect: non-scaling-stroke;
  transition:
    fill 200ms var(--ease),
    stroke 200ms var(--ease),
    stroke-width 200ms var(--ease);
}

.practice-map__site:hover .practice-map__dot {
  fill: var(--color-crimson-deep);
}

.practice-map__site.is-selected .practice-map__dot {
  fill: var(--color-gold-deep);
  stroke: var(--ink);
}

.practice-map__site:focus-visible .practice-map__dot {
  stroke: var(--color-crimson-deep);
  stroke-width: 2.5;
}

.practice-map__ring {
  fill: var(--color-white);
  stroke: var(--color-gold);
  stroke-width: 1.5;
  vector-effect: non-scaling-stroke;
  transform-box: fill-box;
  transform-origin: center;
  animation: ring-in 280ms var(--ease-spring) backwards;
}

.practice-map__pulse {
  fill: none;
  stroke: var(--color-gold-deep);
  stroke-width: 1.5;
  vector-effect: non-scaling-stroke;
  opacity: 0;
  transform-box: fill-box;
  transform-origin: center;
  animation: marker-pulse 1.9s ease-out infinite;
}

.practice-map__note {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--line);
  color: var(--text-muted);
  font-size: var(--fs-12);
  line-height: 1.55;
}

@keyframes district-in {
  from {
    opacity: 0;
    transform: translate3d(0, 7px, 0) scale(0.985);
  }

  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
}

@keyframes badge-in {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

@keyframes count-pop {
  from {
    opacity: 0;
    transform: scale(0.45);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes marker-in {
  from {
    opacity: 0;
    transform: scale(0.35) translateY(-6px);
  }

  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

@keyframes ring-in {
  from {
    opacity: 0;
    transform: scale(0.55);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes marker-pulse {
  0% {
    opacity: 0.55;
    transform: scale(0.65);
  }

  72%,
  100% {
    opacity: 0;
    transform: scale(1.75);
  }
}
</style>
