<script setup>
import { computed } from 'vue'
import { useSiteData } from '../composables/useSiteData.js'
import { useFilters } from '../composables/useFilters.js'
import { formatDate } from '../utils/format.js'

const { map, teamsById, partnersById, visitsBySite } = useSiteData()
const {
  selectedDistrict,
  selectedSiteId,
  districtCounts,
  districtSites: sites,
  selectDistrict,
  selectSite,
  openTeam,
} = useFilters()

const districts = computed(() =>
  map.districts.map((district) => ({
    name: district.name,
    count: districtCounts.value.get(district.name) ?? 0,
  })),
)
const currentSite = computed(
  () => sites.value.find((site) => site.id === selectedSiteId.value) ?? null,
)
const partner = computed(() =>
  currentSite.value ? partnersById.get(currentSite.value.partnerId) : null,
)
const visits = computed(() =>
  (currentSite.value ? (visitsBySite.get(currentSite.value.id) ?? []) : []).map((visit) => ({
    ...visit,
    team: teamsById.get(visit.teamId),
  })),
)
</script>

<template>
  <aside class="site-panel">
    <Transition name="panel-swap" mode="out-in">
      <div :key="selectedDistrict || 'city'" class="site-panel__content">
        <template v-if="!selectedDistrict">
          <h3 class="site-panel__title">选择区县查看点位</h3>
          <p class="site-panel__hint">点左侧地图上的区县，或者直接点下面的名字。</p>
          <ul class="site-panel__districts">
            <li v-for="district in districts" :key="district.name">
              <button
                type="button"
                class="site-panel__district"
                :disabled="!district.count"
                @click="selectDistrict(district.name)"
              >
                <span>{{ district.name }}</span>
                <span class="site-panel__count">{{ district.count }}</span>
              </button>
            </li>
          </ul>
        </template>

        <template v-else>
          <div class="site-panel__head">
            <h3 class="site-panel__title">{{ selectedDistrict }}</h3>
            <button type="button" class="btn btn--ghost btn--small" @click="selectDistrict('')">
              返回全市
            </button>
          </div>

          <p v-if="sites.length === 0" class="site-panel__hint">当前任务筛选下，这个区县没有点位。</p>
          <ul v-else class="site-panel__sites">
            <li v-for="site in sites" :key="site.id">
              <button
                type="button"
                class="site-panel__site"
                :class="{ 'is-active': site.id === selectedSiteId }"
                @click="selectSite(site.id)"
              >
                <span>{{ site.name }}</span>
                <span class="site-panel__count">{{ site.type }}</span>
              </button>
            </li>
          </ul>

          <div v-if="currentSite" class="site-panel__detail">
            <h4 class="site-panel__name">{{ currentSite.name }}</h4>
            <p class="site-panel__meta">{{ currentSite.type }} · {{ currentSite.address }}</p>
            <p class="site-panel__summary">{{ currentSite.summary }}</p>
            <p v-if="partner" class="site-panel__partner">对接单位：{{ partner.name }}</p>

            <h5 class="site-panel__sub">到访队伍与作用</h5>
            <ul class="site-panel__visits">
              <li v-for="visit in visits" :key="visit.id">
                <p>
                  <button type="button" class="link" @click="openTeam(visit.teamId)">
                    {{ visit.team?.name ?? visit.teamId }}
                  </button>
                  <span class="site-panel__meta"> · {{ formatDate(visit.date) }}</span>
                </p>
                <p class="site-panel__role">{{ visit.role }}</p>
              </li>
            </ul>
          </div>
          <p v-else-if="sites.length > 0" class="site-panel__hint">点上面的点位查看详情。</p>
        </template>
      </div>
    </Transition>
  </aside>
</template>

<style scoped>
.site-panel {
  padding: var(--space-5);
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--color-white);
}

.panel-swap-enter-active {
  transition:
    opacity 240ms var(--ease),
    transform 280ms var(--ease);
}

.panel-swap-leave-active {
  transition:
    opacity 120ms ease,
    transform 120ms ease;
}

.panel-swap-enter-from {
  opacity: 0;
  transform: translate3d(0, 8px, 0);
}

.panel-swap-leave-to {
  opacity: 0;
  transform: translate3d(0, -5px, 0);
}

.site-panel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.site-panel__title {
  font-size: var(--fs-20);
}

.site-panel__hint {
  margin-top: var(--space-2);
  color: var(--text-muted);
  font-size: var(--fs-14);
}

.site-panel__districts,
.site-panel__sites {
  display: grid;
  gap: 6px;
  margin-top: var(--space-3);
}

.site-panel__district,
.site-panel__site {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  width: 100%;
  min-height: 42px;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--line);
  border-radius: var(--radius-btn);
  background: var(--color-white);
  font-size: var(--fs-14);
  text-align: left;
  transition:
    transform var(--dur-micro) var(--ease),
    border-color var(--dur-micro) var(--ease),
    background-color var(--dur-micro) var(--ease);
}

.site-panel__district:hover:not(:disabled),
.site-panel__site:hover {
  border-color: var(--color-crimson);
  background: var(--color-crimson-soft);
  transform: translateX(2px);
}

.site-panel__district:disabled {
  color: var(--text-muted);
  cursor: not-allowed;
  opacity: 0.6;
}

.site-panel__site.is-active {
  border-color: var(--color-crimson);
  background: var(--color-crimson-soft);
}

.site-panel__count {
  color: var(--text-muted);
  font-family: var(--font-serif);
  font-size: var(--fs-14);
}

.site-panel__detail {
  margin-top: var(--space-4);
  padding-top: var(--space-4);
  border-top: 1px solid var(--line);
}

.site-panel__name {
  font-size: var(--fs-18);
}

.site-panel__meta {
  color: var(--text-muted);
  font-size: var(--fs-12);
}

.site-panel__summary {
  margin-top: 10px;
  font-size: var(--fs-14);
}

.site-panel__partner {
  margin-top: var(--space-2);
  font-size: var(--fs-14);
}

.site-panel__sub {
  margin-top: var(--space-4);
  font-size: var(--fs-16);
}

.site-panel__visits {
  display: grid;
  gap: 10px;
  margin-top: var(--space-2);
  font-size: var(--fs-14);
}

.site-panel__visits li {
  padding-left: var(--space-3);
  border-left: 2px solid var(--color-gold);
}

.site-panel__role {
  color: var(--text-muted);
}

@media (max-width: 480px) {
  .site-panel {
    padding: var(--space-4);
  }
}
</style>
