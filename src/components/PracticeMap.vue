<script setup>
import { computed } from 'vue'
import { useSiteData } from '../composables/useSiteData.js'
import { useFilters } from '../composables/useFilters.js'

const { map, meta } = useSiteData()
const { selectedDistrict, selectedSiteId, sitesByDistrict, selectDistrict, selectSite } = useFilters()

const counts = computed(
  () => new Map([...sitesByDistrict.value].map(([name, list]) => [name, list.length])),
)
const districtSites = computed(() => sitesByDistrict.value.get(selectedDistrict.value) ?? [])
</script>

<template>
  <div class="practice-map">
    <svg class="practice-map__svg" :viewBox="map.viewBox" role="img" aria-label="绥化市实践点位示意图">
      <g v-for="district in map.districts" :key="district.name">
        <path
          class="practice-map__district"
          :class="{
            'is-selected': district.name === selectedDistrict,
            'is-empty': !counts.get(district.name),
          }"
          :d="district.d"
          fill-rule="evenodd"
          role="button"
          tabindex="0"
          :aria-label="`${district.name}，${counts.get(district.name) ?? 0} 个点位`"
          @click="selectDistrict(district.name)"
          @keydown.enter.prevent="selectDistrict(district.name)"
          @keydown.space.prevent="selectDistrict(district.name)"
        />
        <g
          v-if="district.name !== selectedDistrict"
          class="practice-map__badge"
          :transform="`translate(${district.labelX} ${district.labelY})`"
        >
          <text class="practice-map__label" text-anchor="middle" y="-8">{{ district.name }}</text>
          <g v-if="counts.get(district.name)" transform="translate(0 14)">
            <circle class="practice-map__badge-bg" r="13" />
            <text class="practice-map__count" text-anchor="middle" y="6">
              {{ counts.get(district.name) }}
            </text>
          </g>
        </g>
      </g>

      <g
        v-for="site in districtSites"
        :key="site.id"
        class="practice-map__site"
        role="button"
        tabindex="0"
        :aria-label="site.name"
        @click="selectSite(site.id)"
        @keydown.enter.prevent="selectSite(site.id)"
        @keydown.space.prevent="selectSite(site.id)"
      >
        <circle class="practice-map__hit" :cx="site.x" :cy="site.y" r="20" />
        <circle
          class="practice-map__dot"
          :class="{ 'is-selected': site.id === selectedSiteId }"
          :cx="site.x"
          :cy="site.y"
          r="8"
        />
      </g>
    </svg>
    <p class="practice-map__note">{{ meta.mapDisclaimer }}</p>
  </div>
</template>

<style scoped>
.practice-map {
  padding: var(--space-4);
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: #fff;
}

.practice-map__svg {
  display: block;
  width: 100%;
  height: auto;
}

.practice-map__district {
  fill: var(--bg-paper-alt);
  stroke: #fff;
  stroke-width: 1.5;
  cursor: pointer;
  transition: fill var(--dur-micro) var(--ease);
}

.practice-map__district:hover {
  fill: #e9e4da;
}

.practice-map__district.is-empty {
  fill: #f7f5f1;
}

.practice-map__district.is-selected {
  fill: var(--color-crimson-soft);
  stroke: var(--color-crimson);
  stroke-width: 2;
}

/* 标签和徽标不拦截点击，点到它们等同于点到区县 */
.practice-map__badge {
  pointer-events: none;
}

.practice-map__label {
  fill: var(--text-main);
  font-family: var(--font-serif);
  font-size: 22px;
}

.practice-map__badge-bg {
  fill: #fff;
  stroke: var(--color-gold);
  stroke-width: 1.5;
}

.practice-map__count {
  fill: var(--color-crimson);
  font-family: var(--font-serif);
  font-size: 18px;
  font-weight: var(--fw-semibold);
}

.practice-map__site {
  cursor: pointer;
}

.practice-map__hit {
  fill: transparent;
  pointer-events: all;
}

.practice-map__dot {
  fill: var(--color-crimson);
  stroke: #fff;
  stroke-width: 2;
}

.practice-map__dot.is-selected {
  fill: var(--color-gold-deep);
  stroke: var(--ink);
}

.practice-map__note {
  margin-top: var(--space-3);
  color: var(--text-muted);
  font-size: var(--fs-12);
}
</style>
