<script setup>
import { computed } from 'vue'
import { useSiteData } from '../composables/useSiteData.js'
import { useFilters } from '../composables/useFilters.js'
import { formatDate } from '../utils/format.js'

const { map, teamsById, tasksById, partnersById, visitsBySite } = useSiteData()
const {
  mapMode,
  selectedDistrict,
  selectedSiteId,
  districtCounts,
  districtVisitCounts,
  districtSites: sites,
  visibleSites,
  activeRouteTeam,
  activeRouteStops,
  selectDistrict,
  selectSite,
  setMapMode,
  selectRouteTeam,
  openTeam,
} = useFilters()

const districts = computed(() =>
  map.districts
    .map((district) => ({
      name: district.name,
      count: districtCounts.value.get(district.name) ?? 0,
      visits: districtVisitCounts.value.get(district.name) ?? 0,
    }))
    .sort((a, b) => b.visits - a.visits || b.count - a.count),
)

const maxDistrictVisits = computed(() => Math.max(1, ...districts.value.map((d) => d.visits)))

const currentSite = computed(
  () => sites.value.find((site) => site.id === selectedSiteId.value) ?? sites.value[0] ?? null,
)
const partner = computed(() =>
  currentSite.value ? partnersById.get(currentSite.value.partnerId) : null,
)
const visits = computed(() =>
  (currentSite.value ? (visitsBySite.get(currentSite.value.id) ?? []) : []).map((visit) => {
    const team = teamsById.get(visit.teamId)
    const task = team ? tasksById.get(team.taskId) : null
    return {
      ...visit,
      team,
      task,
    }
  }),
)

const routeTask = computed(() =>
  activeRouteTeam.value ? tasksById.get(activeRouteTeam.value.taskId) : null,
)

function pickDistrict(name) {
  selectDistrict(name)
  const first = visibleSites.value.find((s) => s.district === name)
  if (first) selectSite(first.id)
}

const panelKey = computed(() => {
  if (mapMode.value === 'route') return `route-${activeRouteTeam.value?.id ?? 'none'}`
  if (selectedDistrict.value) return `district-${selectedDistrict.value}`
  return 'city'
})
</script>

<template>
  <aside class="site-panel">
    <Transition name="panel-swap" mode="out-in">
      <div :key="panelKey" class="site-panel__content">
        <!-- 模式三：队伍足迹轨迹视图 -->
        <template v-if="mapMode === 'route' && activeRouteTeam">
          <div class="site-panel__head">
            <div>
              <span
                class="site-panel__pill"
                :style="{ background: routeTask?.theme?.color ?? '#9e1b24' }"
              >
                {{ routeTask?.name ?? '队伍轨迹' }}
              </span>
              <h3 class="site-panel__title">{{ activeRouteTeam.name }}</h3>
            </div>
            <button type="button" class="btn btn--ghost btn--small" @click="setMapMode('overview')">
              返回全景
            </button>
          </div>

          <p class="site-panel__hint">
            {{ activeRouteTeam.college }} · 队长 {{ activeRouteTeam.leader }} ·
            共到访 {{ activeRouteStops.length }} 个实践点位
          </p>

          <ol class="route-timeline">
            <li
              v-for="stop in activeRouteStops"
              :key="stop.id"
              class="route-timeline__item"
              :class="{ 'is-selected': stop.site.id === selectedSiteId }"
              @click="selectSite(stop.site.id)"
            >
              <span class="route-timeline__step">0{{ stop.step }}</span>
              <div class="route-timeline__card">
                <div class="route-timeline__top">
                  <strong>{{ stop.site.name }}</strong>
                  <span class="site-panel__meta">{{ stop.site.district }}</span>
                </div>
                <p class="route-timeline__role">{{ stop.role }}</p>
                <p class="site-panel__meta">
                  {{ formatDate(stop.date) }}
                  <template v-if="partnersById.get(stop.site.partnerId)">
                    · 对接 {{ partnersById.get(stop.site.partnerId).name }}
                  </template>
                </p>
              </div>
            </li>
          </ol>

          <button
            type="button"
            class="btn btn--primary site-panel__fullbtn"
            @click="openTeam(activeRouteTeam.id)"
          >
            打开该队完整成果档案 →
          </button>
        </template>

        <!-- 模式一：全市县市区热力榜单 -->
        <template v-else-if="!selectedDistrict">
          <div class="site-panel__head">
            <div>
              <p class="site-panel__kicker">COUNTY-UNIVERSITY DIRECTORY</p>
              <h3 class="site-panel__title">绥化十县市区结对点位分布</h3>
            </div>
          </div>
          <p class="site-panel__hint">点击地图区域或下方县市区条目，即可平滑聚焦查看点位与对接单位。</p>
          <ul class="site-panel__districts">
            <li v-for="district in districts" :key="district.name">
              <button
                type="button"
                class="site-panel__district"
                :disabled="!district.count"
                @click="pickDistrict(district.name)"
              >
                <span class="site-panel__d-name">{{ district.name }}</span>
                <span class="site-panel__d-bar" aria-hidden="true">
                  <span
                    class="site-panel__d-fill"
                    :style="{ width: `${(district.visits / maxDistrictVisits) * 100}%` }"
                  ></span>
                </span>
                <span class="site-panel__d-meta">
                  <strong>{{ district.count }}</strong> 点 / {{ district.visits }} 访
                </span>
              </button>
            </li>
          </ul>
        </template>

        <!-- 模式二：单区县聚焦与点位详情 -->
        <template v-else>
          <div class="site-panel__head">
            <div>
              <p class="site-panel__kicker">COUNTY FOCUS</p>
              <h3 class="site-panel__title">{{ selectedDistrict }}</h3>
            </div>
            <button type="button" class="btn btn--ghost btn--small" @click="setMapMode('overview')">
              返回全景
            </button>
          </div>

          <p v-if="sites.length === 0" class="site-panel__hint">
            当前任务筛选下，{{ selectedDistrict }} 暂无匹配点位。
          </p>

          <ul v-else class="site-panel__sites">
            <li v-for="site in sites" :key="site.id">
              <button
                type="button"
                class="site-panel__site"
                :class="{ 'is-active': site.id === currentSite?.id }"
                @click="selectSite(site.id)"
              >
                <span class="site-panel__site-main">
                  <span
                    class="site-panel__site-dot"
                    :style="{ background: site.primaryColor }"
                  ></span>
                  <span>{{ site.name }}</span>
                </span>
                <span class="site-panel__type">{{ site.type }}</span>
              </button>
            </li>
          </ul>

          <div v-if="currentSite" class="site-panel__detail">
            <div class="site-panel__detail-head">
              <h4 class="site-panel__name">{{ currentSite.name }}</h4>
              <span class="site-panel__type">{{ currentSite.type }}</span>
            </div>
            <p class="site-panel__meta">位置：{{ currentSite.district }} · {{ currentSite.address }}</p>
            <p class="site-panel__summary">{{ currentSite.summary }}</p>

            <div v-if="partner" class="site-panel__partner-box">
              <span class="site-panel__partner-label">对接单位</span>
              <strong>{{ partner.name }}</strong>
              <span class="site-panel__meta">{{ partner.type }}</span>
            </div>

            <h5 class="site-panel__sub">到访队伍与赋能作用（{{ visits.length }}）</h5>
            <ul class="site-panel__visits">
              <li v-for="visit in visits" :key="visit.id" class="site-panel__visit-card">
                <div class="site-panel__visit-top">
                  <button type="button" class="link" @click="openTeam(visit.teamId)">
                    {{ visit.team?.name ?? visit.teamId }}
                  </button>
                  <span class="site-panel__meta">{{ formatDate(visit.date) }}</span>
                </div>
                <p class="site-panel__role">{{ visit.role }}</p>
                <div class="site-panel__visit-actions">
                  <span
                    v-if="visit.task"
                    class="site-panel__mini-tag"
                    :style="{ color: visit.task.theme.color, background: visit.task.theme.soft }"
                  >
                    {{ visit.task.name }}
                  </span>
                  <button
                    type="button"
                    class="site-panel__trace-btn"
                    @click="selectRouteTeam(visit.teamId)"
                  >
                    看该队地图轨迹 →
                  </button>
                </div>
              </li>
            </ul>
          </div>
        </template>
      </div>
    </Transition>
  </aside>
</template>

<style scoped>
.site-panel {
  padding: clamp(18px, 2vw, 24px);
  border: 1px solid var(--line);
  border-radius: var(--radius-panel);
  background: var(--color-white);
  box-shadow: var(--shadow-sm);
}

.panel-swap-enter-active {
  transition:
    opacity 180ms var(--ease),
    transform 200ms var(--ease);
}

.panel-swap-leave-active {
  transition:
    opacity 90ms ease,
    transform 90ms ease;
}

.panel-swap-enter-from {
  opacity: 0;
  transform: translate3d(0, 10px, 0);
}

.panel-swap-leave-to {
  opacity: 0;
  transform: translate3d(0, -5px, 0);
}

.site-panel__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
}

.site-panel__kicker {
  color: var(--color-gold-deep);
  font-size: 11px;
  font-weight: var(--fw-semibold);
  letter-spacing: 0.12em;
}

.site-panel__pill {
  display: inline-block;
  margin-bottom: 6px;
  padding: 2px 10px;
  border-radius: var(--radius-pill);
  color: var(--color-white);
  font-size: 11px;
  font-weight: var(--fw-semibold);
}

.site-panel__title {
  color: var(--color-navy);
  font-size: var(--fs-20);
}

.site-panel__hint {
  margin-top: 6px;
  color: var(--text-muted);
  font-size: var(--fs-13);
}

.site-panel__districts,
.site-panel__sites {
  display: grid;
  gap: 7px;
  margin-top: var(--space-4);
}

.site-panel__district {
  display: grid;
  grid-template-columns: 4.5em 1fr auto;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 42px;
  padding: 8px 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--bg-surface-muted);
  font-size: var(--fs-14);
  text-align: left;
  transition:
    transform var(--dur-micro) var(--ease),
    border-color var(--dur-micro) var(--ease),
    background-color var(--dur-micro) var(--ease);
}

.site-panel__district:hover:not(:disabled) {
  border-color: var(--color-crimson);
  background: var(--color-crimson-soft);
  transform: translateX(3px);
}

.site-panel__district:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.site-panel__d-name {
  color: var(--color-navy);
  font-weight: var(--fw-semibold);
}

.site-panel__d-bar {
  height: 6px;
  overflow: hidden;
  border-radius: var(--radius-pill);
  background: rgba(18, 33, 54, 0.08);
}

.site-panel__d-fill {
  display: block;
  height: 100%;
  border-radius: var(--radius-pill);
  background: linear-gradient(90deg, var(--color-gold) 0%, var(--color-crimson) 100%);
}

.site-panel__d-meta {
  color: var(--text-muted);
  font-size: var(--fs-12);
  white-space: nowrap;
}

.site-panel__d-meta strong {
  color: var(--color-crimson);
  font-family: var(--font-serif);
  font-size: var(--fs-14);
}

.site-panel__site {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  min-height: 42px;
  padding: 8px 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--color-white);
  font-size: var(--fs-14);
  text-align: left;
  transition:
    border-color var(--dur-micro) var(--ease),
    background-color var(--dur-micro) var(--ease),
    transform var(--dur-micro) var(--ease);
}

.site-panel__site:hover {
  border-color: var(--color-crimson);
  transform: translateX(2px);
}

.site-panel__site.is-active {
  border-color: var(--color-crimson);
  background: var(--color-crimson-soft);
  font-weight: var(--fw-semibold);
}

.site-panel__site-main {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.site-panel__site-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.site-panel__type {
  flex-shrink: 0;
  padding: 2px 8px;
  border-radius: var(--radius-tag);
  background: var(--bg-paper);
  color: var(--text-muted);
  font-size: 11px;
}

.site-panel__detail {
  margin-top: var(--space-4);
  padding-top: var(--space-4);
  border-top: 1px solid var(--line);
}

.site-panel__detail-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.site-panel__name {
  color: var(--color-navy);
  font-size: var(--fs-18);
}

.site-panel__meta {
  color: var(--text-muted);
  font-size: var(--fs-12);
}

.site-panel__summary {
  margin-top: 8px;
  color: var(--text-secondary);
  font-size: var(--fs-14);
}

.site-panel__partner-box {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 10px;
  margin-top: var(--space-3);
  padding: 10px 12px;
  border: 1px solid rgba(198, 159, 85, 0.38);
  border-radius: 10px;
  background: var(--color-gold-soft);
  font-size: var(--fs-13);
}

.site-panel__partner-label {
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--color-gold);
  color: var(--color-white);
  font-size: 11px;
  font-weight: var(--fw-semibold);
}

.site-panel__sub {
  margin-top: var(--space-4);
  color: var(--color-navy);
  font-size: var(--fs-15);
}

.site-panel__visits {
  display: grid;
  gap: 10px;
  margin-top: var(--space-2);
}

.site-panel__visit-card {
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-left: 3px solid var(--color-crimson);
  border-radius: 10px;
  background: var(--bg-surface-muted);
}

.site-panel__visit-top {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 6px;
  font-size: var(--fs-14);
}

.site-panel__role {
  margin-top: 5px;
  color: var(--text-secondary);
  font-size: var(--fs-13);
}

.site-panel__visit-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 8px;
}

.site-panel__mini-tag {
  padding: 2px 8px;
  border-radius: var(--radius-tag);
  font-size: 11px;
  font-weight: var(--fw-semibold);
}

.site-panel__trace-btn {
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-navy-mid);
  font-size: var(--fs-12);
  font-weight: var(--fw-semibold);
}

.site-panel__trace-btn:hover {
  color: var(--color-crimson);
  text-decoration: underline;
}

/* 轨迹模式时间轴 */
.route-timeline {
  display: grid;
  gap: 10px;
  margin-top: var(--space-4);
}

.route-timeline__item {
  display: grid;
  grid-template-columns: 30px 1fr;
  gap: 10px;
  cursor: pointer;
}

.route-timeline__step {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--color-navy);
  color: var(--color-gold-light);
  font-family: var(--font-serif);
  font-size: var(--fs-12);
  font-weight: var(--fw-bold);
}

.route-timeline__item.is-selected .route-timeline__step {
  background: var(--color-crimson);
  color: var(--color-white);
}

.route-timeline__card {
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--bg-surface-muted);
  transition: border-color var(--dur-micro) var(--ease);
}

.route-timeline__item.is-selected .route-timeline__card,
.route-timeline__item:hover .route-timeline__card {
  border-color: var(--color-crimson);
  background: var(--color-crimson-soft);
}

.route-timeline__top {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: var(--fs-14);
}

.route-timeline__role {
  margin-top: 4px;
  color: var(--text-secondary);
  font-size: var(--fs-13);
}

.site-panel__fullbtn {
  width: 100%;
  margin-top: var(--space-4);
}
</style>
