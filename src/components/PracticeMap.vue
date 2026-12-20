<script setup>
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { useSiteData } from '../composables/useSiteData.js'
import { useFilters } from '../composables/useFilters.js'

const { map, meta, tasks, teams, partnersById } = useSiteData()
const {
  mapMode,
  selectedDistrict,
  selectedSiteId,
  routeTeamId,
  visibleTeams,
  visibleSites,
  districtCounts: counts,
  districtVisitCounts,
  districtSites,
  activeRouteTeam,
  activeRouteStops,
  selectDistrict,
  selectSite,
  setMapMode,
  selectRouteTeam,
} = useFilters()

const hoveredDistrict = ref('')
const hoveredSiteId = ref('')
const isTouring = ref(false)
let tourTimer = null
let zoomRaf = 0

const fullBox = { x: 0, y: 0, w: map.width, h: map.height }
const currentBox = reactive({ ...fullBox })

const viewBoxString = computed(
  () =>
    `${currentBox.x.toFixed(1)} ${currentBox.y.toFixed(1)} ${currentBox.w.toFixed(1)} ${currentBox.h.toFixed(1)}`,
)
const isZoomed = computed(() => currentBox.w < map.width - 8)

// 绥化中心枢纽（北林区行政中心）作为全景赋能弧线起点
const hubPoint = computed(() => {
  const beilin = map.districts.find((d) => d.name === '北林区') ?? map.districts[0]
  return { x: beilin.centerX, y: beilin.centerY }
})

// 为全景飞线生成柔和的二次贝塞尔曲线路径
function buildArcPath(from, to) {
  const mx = (from.x + to.x) / 2
  const my = (from.y + to.y) / 2
  const dx = to.x - from.x
  const dy = to.y - from.y
  const dist = Math.hypot(dx, dy)
  if (dist < 10) return ''
  const lift = Math.min(95, Math.max(24, dist * 0.22))
  const nx = -dy / dist
  const ny = dx / dist
  const cx = mx + nx * lift * (ny < 0 ? 1 : -1)
  const cy = my - Math.abs(ny * lift) - lift * 0.35
  return `M${from.x.toFixed(1)} ${from.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`
}

const overviewArcs = computed(() => {
  if (mapMode.value !== 'overview') return []
  const origin = hubPoint.value
  return visibleSites.value
    .map((site) => ({
      id: site.id,
      color: site.primaryColor,
      d: buildArcPath(origin, site),
    }))
    .filter((item) => item.d)
})

// 队伍轨迹连线（按时间顺序连接每个到访点位）
const routeSegments = computed(() => {
  if (mapMode.value !== 'route' || activeRouteStops.value.length < 2) return []
  const stops = activeRouteStops.value
  const segments = []
  for (let i = 0; i < stops.length - 1; i += 1) {
    const a = stops[i].site
    const b = stops[i + 1].site
    const d = buildArcPath(a, b)
    if (d) segments.push({ id: `${a.id}-${b.id}`, d })
  }
  return segments
})

const routeDistrictSet = computed(
  () => new Set(activeRouteStops.value.map((stop) => stop.site.district)),
)

// 当前模式应展示的点位集合
const displayedSites = computed(() => {
  if (mapMode.value === 'route') {
    return activeRouteStops.value.map((stop) => ({
      ...stop.site,
      step: stop.step,
      role: stop.role,
      date: stop.date,
    }))
  }
  if (mapMode.value === 'district' && selectedDistrict.value) {
    return districtSites.value
  }
  return visibleSites.value
})

const maxVisits = computed(() => Math.max(1, ...districtVisitCounts.value.values()))

function heatLevel(districtName) {
  const c = counts.value.get(districtName) ?? 0
  if (!c) return 'empty'
  const v = districtVisitCounts.value.get(districtName) ?? c
  const ratio = v / maxVisits.value
  if (ratio >= 0.72) return 'high'
  if (ratio >= 0.4) return 'mid'
  return 'low'
}

// 计算目标区县的聚焦 viewBox（保持与原图一致纵横比，避免裁剪或变形）
function targetBoxForDistrict(districtName) {
  const district = map.districts.find((d) => d.name === districtName)
  if (!district?.bounds) return fullBox
  const pad = 76
  const aspect = map.width / map.height
  let w = Math.max(360, district.bounds.width + pad * 2)
  let h = Math.max(360 / aspect, district.bounds.height + pad * 2)
  if (w / h > aspect) {
    h = w / aspect
  } else {
    w = h * aspect
  }
  w = Math.min(map.width, w)
  h = Math.min(map.height, h)
  const cx = district.bounds.x + district.bounds.width / 2
  const cy = district.bounds.y + district.bounds.height / 2
  const x = Math.max(0, Math.min(map.width - w, cx - w / 2))
  const y = Math.max(0, Math.min(map.height - h, cy - h / 2))
  return { x, y, w, h }
}

function animateViewBox(target) {
  if (typeof window === 'undefined') {
    Object.assign(currentBox, target)
    return
  }
  if (zoomRaf) cancelAnimationFrame(zoomRaf)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    Object.assign(currentBox, target)
    return
  }
  const start = { ...currentBox }
  const t0 = performance.now()
  const duration = 420
  function step(now) {
    const p = Math.min(1, (now - t0) / duration)
    const e = 1 - Math.pow(1 - p, 3)
    currentBox.x = start.x + (target.x - start.x) * e
    currentBox.y = start.y + (target.y - start.y) * e
    currentBox.w = start.w + (target.w - start.w) * e
    currentBox.h = start.h + (target.h - start.h) * e
    if (p < 1) {
      zoomRaf = requestAnimationFrame(step)
    } else {
      Object.assign(currentBox, target)
    }
  }
  zoomRaf = requestAnimationFrame(step)
}

watch(
  [mapMode, selectedDistrict],
  ([mode, district]) => {
    if (mode === 'district' && district) {
      animateViewBox(targetBoxForDistrict(district))
    } else {
      animateViewBox(fullBox)
    }
  },
  { flush: 'post' },
)

function handleDistrictClick(districtName) {
  stopTour()
  if (selectedDistrict.value === districtName && mapMode.value === 'district') {
    selectDistrict('')
    return
  }
  selectDistrict(districtName)
  // 选中区县时自动展开首个点位详情，减少一次点击
  const firstSite = visibleSites.value.find((site) => site.district === districtName)
  if (firstSite) selectSite(firstSite.id)
}

function handleSiteClick(site) {
  stopTour()
  if (mapMode.value === 'route') {
    selectSite(site.id)
    return
  }
  if (selectedDistrict.value !== site.district) {
    selectDistrict(site.district)
  }
  selectSite(site.id)
}

function resetZoom() {
  stopTour()
  if (mapMode.value === 'district') {
    selectDistrict('')
  } else {
    animateViewBox(fullBox)
  }
}

// 路演巡礼自动轮播（答辩展台大屏友好，用户点击即刻停止）
function stopTour() {
  isTouring.value = false
  if (tourTimer) {
    clearInterval(tourTimer)
    tourTimer = null
  }
}

function toggleTour() {
  if (isTouring.value) {
    stopTour()
    return
  }
  const activeDistricts = map.districts.filter((d) => (counts.value.get(d.name) ?? 0) > 0)
  if (activeDistricts.length === 0) return
  isTouring.value = true
  let idx = Math.max(0, activeDistricts.findIndex((d) => d.name === selectedDistrict.value))
  const advance = () => {
    const target = activeDistricts[idx % activeDistricts.length]
    selectDistrict(target.name)
    const first = visibleSites.value.find((s) => s.district === target.name)
    if (first) selectSite(first.id)
    idx += 1
  }
  advance()
  tourTimer = setInterval(advance, 3600)
}

onBeforeUnmount(() => {
  stopTour()
  if (zoomRaf) cancelAnimationFrame(zoomRaf)
})

const hoverSummary = computed(() => {
  if (hoveredSiteId.value) {
    const site = displayedSites.value.find((s) => s.id === hoveredSiteId.value)
    if (site) {
      const partner = partnersById.get(site.partnerId)
      return {
        tag: `${site.district} · ${site.type}`,
        title: site.name,
        sub: partner ? `对接单位：${partner.name}` : `累计到访 ${site.visitCount ?? 1} 队次`,
      }
    }
  }
  if (hoveredDistrict.value) {
    const c = counts.value.get(hoveredDistrict.value) ?? 0
    const v = districtVisitCounts.value.get(hoveredDistrict.value) ?? 0
    const isCurrent = selectedDistrict.value === hoveredDistrict.value && mapMode.value === 'district'
    return {
      tag: isCurrent ? '已聚焦 · 点击复位全景' : '点击聚焦该区县',
      title: hoveredDistrict.value,
      sub: c > 0 ? `${c} 个实践点位 · ${v} 次团队到访` : '当前任务筛选下暂无点位',
    }
  }
  return null
})

const routeOptions = computed(() => (visibleTeams.value.length ? visibleTeams.value : teams))
</script>

<template>
  <div class="sandtable">
    <!-- 顶部沙盘控制台 -->
    <div class="sandtable__toolbar">
      <div class="sandtable__modes" role="tablist" aria-label="实践地图视图模式">
        <button
          type="button"
          role="tab"
          class="sandtable__mode"
          :class="{ 'is-active': mapMode === 'overview' }"
          :aria-selected="mapMode === 'overview'"
          @click="stopTour(); setMapMode('overview')"
        >
          全景赋能网
        </button>
        <button
          type="button"
          role="tab"
          class="sandtable__mode"
          :class="{ 'is-active': mapMode === 'district' }"
          :aria-selected="mapMode === 'district'"
          @click="
            stopTour();
            selectedDistrict ? setMapMode('district') : handleDistrictClick(map.districts[0].name)
          "
        >
          区县聚焦
        </button>
        <button
          type="button"
          role="tab"
          class="sandtable__mode"
          :class="{ 'is-active': mapMode === 'route' }"
          :aria-selected="mapMode === 'route'"
          @click="stopTour(); setMapMode('route')"
        >
          队伍足迹轨迹
        </button>
      </div>

      <div class="sandtable__controls">
        <select
          v-if="mapMode === 'route'"
          class="sandtable__select"
          aria-label="选择要演示轨迹的实践队伍"
          :value="routeTeamId"
          @change="selectRouteTeam($event.target.value)"
        >
          <option v-for="team in routeOptions" :key="team.id" :value="team.id">
            {{ team.name }}
          </option>
        </select>

        <button
          v-if="isZoomed"
          type="button"
          class="sandtable__ctrl-btn"
          @click="resetZoom"
        >
          复位全景
        </button>

        <button
          type="button"
          class="sandtable__ctrl-btn"
          :class="{ 'is-playing': isTouring }"
          @click="toggleTour"
        >
          <span class="sandtable__tour-dot" aria-hidden="true"></span>
          <span>{{ isTouring ? '停止巡礼' : '路演巡礼' }}</span>
        </button>
      </div>
    </div>

    <!-- 地图画布区 -->
    <div class="sandtable__canvas">
      <!-- 悬浮态 HUD 提示卡 -->
      <Transition name="hud-fade">
        <div v-if="hoverSummary" class="sandtable__hud" aria-hidden="true">
          <span class="sandtable__hud-tag">{{ hoverSummary.tag }}</span>
          <p class="sandtable__hud-title">{{ hoverSummary.title }}</p>
          <p class="sandtable__hud-sub">{{ hoverSummary.sub }}</p>
        </div>
      </Transition>

      <!-- 当前聚焦/轨迹状态角标 -->
      <div class="sandtable__status">
        <template v-if="mapMode === 'route' && activeRouteTeam">
          <span class="sandtable__status-dot sandtable__status-dot--gold"></span>
          <span>轨迹回放：{{ activeRouteTeam.name }}（{{ activeRouteStops.length }} 站）</span>
        </template>
        <template v-else-if="mapMode === 'district' && selectedDistrict">
          <span class="sandtable__status-dot"></span>
          <span>当前聚焦：{{ selectedDistrict }}（{{ districtSites.length }} 个点位）</span>
        </template>
        <template v-else>
          <span class="sandtable__status-dot sandtable__status-dot--navy"></span>
          <span>绥化市十县市区 · 共展示 {{ visibleSites.length }} 个活跃点位</span>
        </template>
      </div>

      <svg
        class="practice-map__svg"
        :viewBox="viewBoxString"
        role="img"
        aria-label="绥化市实践点位数字沙盘示意图"
      >
        <defs>
          <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#C69F55" />
            <stop offset="100%" stop-color="#A41D29" />
          </linearGradient>
        </defs>

        <!-- 经纬测绘底纹与指北针（只在全景比例下保持柔和） -->
        <g class="practice-map__graticule" aria-hidden="true">
          <line x1="200" y1="20" x2="200" y2="1010" />
          <line x1="500" y1="20" x2="500" y2="1010" />
          <line x1="800" y1="20" x2="800" y2="1010" />
          <line x1="20" y1="260" x2="980" y2="260" />
          <line x1="20" y1="520" x2="980" y2="520" />
          <line x1="20" y1="780" x2="980" y2="780" />
          <text x="206" y="42">125.6°E</text>
          <text x="506" y="42">126.7°E</text>
          <text x="806" y="42">127.8°E</text>
          <text x="26" y="252">47.4°N</text>
          <text x="26" y="512">46.7°N</text>
          <text x="26" y="772">46.0°N</text>
        </g>

        <!-- 指北针 -->
        <g class="practice-map__compass" transform="translate(928 84)" aria-hidden="true">
          <circle r="28" class="practice-map__compass-ring" />
          <polygon points="0,-20 6,0 0,-5 -6,0" fill="#A41D29" />
          <polygon points="0,20 6,0 0,5 -6,0" fill="#8C99A8" />
          <text y="-34" text-anchor="middle">N</text>
        </g>

        <!-- 3D 沙盘底座阴影层 -->
        <g class="practice-map__extrusion" transform="translate(6 11)" aria-hidden="true">
          <use
            v-for="district in map.districts"
            :key="`shadow-${district.name}`"
            :href="`#district-shape-${district.adcode}`"
          />
        </g>

        <!-- 10 个行政区县可交互多边形 -->
        <g class="practice-map__districts">
          <path
            v-for="(district, index) in map.districts"
            :id="`district-shape-${district.adcode}`"
            :key="district.name"
            class="practice-map__district"
            :class="[
              `is-heat-${heatLevel(district.name)}`,
              {
                'is-selected': district.name === selectedDistrict,
                'is-dimmed':
                  (mapMode === 'district' && selectedDistrict && district.name !== selectedDistrict) ||
                  (mapMode === 'route' && routeDistrictSet.size > 0 && !routeDistrictSet.has(district.name)),
                'is-route-hit': mapMode === 'route' && routeDistrictSet.has(district.name),
                'is-empty': !counts.get(district.name),
              },
            ]"
            :d="district.d"
            :style="{ '--map-index': index }"
            fill-rule="evenodd"
            role="button"
            tabindex="0"
            :aria-label="`${district.name}，${counts.get(district.name) ?? 0} 个点位`"
            :aria-pressed="district.name === selectedDistrict"
            @click="handleDistrictClick(district.name)"
            @keydown.enter.prevent="handleDistrictClick(district.name)"
            @keydown.space.prevent="handleDistrictClick(district.name)"
            @mouseenter="hoveredDistrict = district.name"
            @mouseleave="hoveredDistrict = ''"
            @focus="hoveredDistrict = district.name"
            @blur="hoveredDistrict = ''"
          />
        </g>

        <!-- 全景赋能辐射飞线 -->
        <g v-if="overviewArcs.length" class="practice-map__arcs" aria-hidden="true">
          <path
            v-for="(arc, idx) in overviewArcs"
            :key="`arc-${arc.id}`"
            class="practice-map__arc"
            :d="arc.d"
            :stroke="arc.color"
            :style="{ animationDelay: `${idx * 160}ms` }"
          />
        </g>

        <!-- 队伍足迹轨迹连线 -->
        <g v-if="routeSegments.length" class="practice-map__routes" aria-hidden="true">
          <path
            v-for="seg in routeSegments"
            :key="seg.id"
            class="practice-map__route-base"
            :d="seg.d"
          />
          <path
            v-for="seg in routeSegments"
            :key="`flow-${seg.id}`"
            class="practice-map__route-flow"
            stroke="url(#routeGrad)"
            :d="seg.d"
          />
        </g>

        <!-- 区县地名与数量徽标 -->
        <g class="practice-map__badges" aria-hidden="true">
          <g
            v-for="(district, index) in map.districts"
            :key="district.name"
            class="practice-map__badge"
            :class="{
              'is-selected': district.name === selectedDistrict,
              'is-empty': !counts.get(district.name),
              'is-hovered': district.name === hoveredDistrict,
              'is-dimmed':
                (mapMode === 'district' && selectedDistrict && district.name !== selectedDistrict) ||
                (mapMode === 'route' && routeDistrictSet.size > 0 && !routeDistrictSet.has(district.name)),
            }"
            :style="{ '--map-index': index }"
            :transform="`translate(${district.labelX} ${district.labelY})`"
          >
            <text class="practice-map__label" text-anchor="middle" y="-8">{{ district.name }}</text>
            <g v-if="counts.get(district.name) && mapMode !== 'route'" transform="translate(0 16)">
              <g :key="counts.get(district.name)" class="practice-map__count-badge">
                <circle class="practice-map__badge-bg" r="13.5" />
                <text class="practice-map__count" text-anchor="middle" y="5.5">
                  {{ counts.get(district.name) }}
                </text>
              </g>
            </g>
          </g>
        </g>

        <!-- 实践点位信标（按主任务着色；轨迹模式显示序号徽标） -->
        <g class="practice-map__sites">
          <g
            v-for="(site, index) in displayedSites"
            :key="`${mapMode}-${site.id}`"
            class="practice-map__site"
            :class="{
              'is-selected': site.id === selectedSiteId,
              'is-route-stop': mapMode === 'route',
            }"
            :style="{ '--site-index': index, '--site-color': site.primaryColor }"
            role="button"
            tabindex="0"
            :aria-label="site.name"
            :aria-pressed="site.id === selectedSiteId"
            @click="handleSiteClick(site)"
            @keydown.enter.prevent="handleSiteClick(site)"
            @keydown.space.prevent="handleSiteClick(site)"
            @mouseenter="hoveredSiteId = site.id"
            @mouseleave="hoveredSiteId = ''"
            @focus="hoveredSiteId = site.id"
            @blur="hoveredSiteId = ''"
          >
            <circle class="practice-map__hit" :cx="site.x" :cy="site.y" r="26" />
            <g class="practice-map__marker">
              <circle
                class="practice-map__pulse"
                :class="{ 'is-always': site.id === selectedSiteId || mapMode === 'route' }"
                :cx="site.x"
                :cy="site.y"
                :r="mapMode === 'route' ? 24 : 18"
              />
              <circle
                v-if="site.id === selectedSiteId"
                class="practice-map__ring"
                :cx="site.x"
                :cy="site.y"
                r="14"
              />
              <circle
                class="practice-map__dot"
                :cx="site.x"
                :cy="site.y"
                :r="mapMode === 'route' ? 14 : mapMode === 'district' ? 10 : 8"
              />
              <text
                v-if="mapMode === 'route' && site.step"
                class="practice-map__step-text"
                :x="site.x"
                :y="site.y + 5"
                text-anchor="middle"
              >
                {{ site.step }}
              </text>
            </g>
          </g>
        </g>
      </svg>
    </div>

    <!-- 快捷区县胶囊条（移动端拇指点选极度友好） -->
    <div class="sandtable__quickbar" role="group" aria-label="快捷切换县市区">
      <button
        type="button"
        class="sandtable__qchip"
        :class="{ 'is-active': !selectedDistrict && mapMode === 'overview' }"
        @click="stopTour(); setMapMode('overview')"
      >
        全域
      </button>
      <button
        v-for="district in map.districts"
        :key="`q-${district.name}`"
        type="button"
        class="sandtable__qchip"
        :class="{ 'is-active': selectedDistrict === district.name }"
        :disabled="!counts.get(district.name)"
        @click="handleDistrictClick(district.name)"
      >
        <span>{{ district.name }}</span>
        <span class="sandtable__qcount">{{ counts.get(district.name) ?? 0 }}</span>
      </button>
    </div>

    <!-- 图例与合规声明 -->
    <div class="sandtable__footer">
      <div class="sandtable__legend">
        <span class="sandtable__legend-group">
          <span v-for="task in tasks" :key="`leg-${task.id}`" class="sandtable__legend-item">
            <span class="sandtable__swatch" :style="{ background: task.theme.color }"></span>
            <span>{{ task.shortName }}</span>
          </span>
        </span>
        <span class="sandtable__legend-heat" aria-hidden="true">
          <span>热度</span>
          <i style="background: var(--map-district-low)"></i>
          <i style="background: var(--map-district-mid)"></i>
          <i style="background: var(--map-district-high)"></i>
        </span>
      </div>
      <p class="practice-map__note">{{ meta.mapDisclaimer }}</p>
    </div>
  </div>
</template>

<style scoped>
.sandtable {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: var(--radius-panel);
  background: var(--color-white);
  box-shadow: var(--shadow-sm);
}

.sandtable__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--line);
  background: linear-gradient(180deg, #ffffff 0%, #faf8f3 100%);
}

.sandtable__modes {
  display: inline-flex;
  padding: 3px;
  border: 1px solid var(--line);
  border-radius: var(--radius-pill);
  background: var(--bg-paper);
}

.sandtable__mode {
  padding: 6px 13px;
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--text-secondary);
  font-size: var(--fs-13);
  font-weight: var(--fw-medium);
  white-space: nowrap;
  transition:
    background-color var(--dur-micro) var(--ease),
    color var(--dur-micro) var(--ease),
    box-shadow var(--dur-micro) var(--ease);
}

.sandtable__mode.is-active {
  background: var(--color-navy);
  color: var(--color-white);
  font-weight: var(--fw-semibold);
  box-shadow: 0 4px 10px -6px rgba(18, 33, 54, 0.7);
}

.sandtable__controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.sandtable__select {
  max-width: 210px;
  height: 34px;
  padding: 0 10px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-pill);
  background: var(--color-white);
  font-size: var(--fs-13);
}

.sandtable__ctrl-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-pill);
  background: var(--color-white);
  color: var(--text-secondary);
  font-size: var(--fs-12);
  font-weight: var(--fw-semibold);
  white-space: nowrap;
  transition:
    border-color var(--dur-micro) var(--ease),
    background-color var(--dur-micro) var(--ease),
    color var(--dur-micro) var(--ease);
}

.sandtable__ctrl-btn:hover {
  border-color: var(--color-crimson);
  color: var(--color-crimson);
}

.sandtable__ctrl-btn.is-playing {
  border-color: var(--color-crimson);
  background: var(--color-crimson-soft);
  color: var(--color-crimson);
}

.sandtable__tour-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}

.sandtable__ctrl-btn.is-playing .sandtable__tour-dot {
  animation: dot-blink 1.1s ease-in-out infinite;
}

.sandtable__canvas {
  position: relative;
  padding: 12px 14px 10px;
  background:
    radial-gradient(circle at 18% 12%, rgba(198, 159, 85, 0.12), transparent 36%),
    radial-gradient(circle at 86% 88%, rgba(18, 33, 54, 0.05), transparent 40%),
    var(--map-bg);
}

.sandtable__status {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 6px;
  padding: 4px 11px;
  border: 1px solid var(--line);
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.88);
  color: var(--color-navy);
  font-size: var(--fs-12);
  font-weight: var(--fw-medium);
}

.sandtable__status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--color-crimson);
}

.sandtable__status-dot--gold {
  background: var(--color-gold-deep);
}

.sandtable__status-dot--navy {
  background: var(--color-navy);
}

.sandtable__hud {
  position: absolute;
  top: 52px;
  left: 16px;
  z-index: 4;
  max-width: 240px;
  padding: 10px 13px;
  border: 1px solid rgba(231, 207, 154, 0.45);
  border-radius: 12px;
  background: rgba(18, 33, 54, 0.92);
  color: var(--color-white);
  box-shadow: var(--shadow-md);
  pointer-events: none;
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}

.sandtable__hud-tag {
  color: var(--color-gold-light);
  font-size: 11px;
}

.sandtable__hud-title {
  margin-top: 2px;
  font-family: var(--font-serif);
  font-size: var(--fs-15);
  font-weight: var(--fw-semibold);
}

.sandtable__hud-sub {
  margin-top: 3px;
  color: rgba(230, 226, 216, 0.82);
  font-size: var(--fs-12);
}

.hud-fade-enter-active,
.hud-fade-leave-active {
  transition:
    opacity 160ms var(--ease),
    transform 160ms var(--ease);
}

.hud-fade-enter-from,
.hud-fade-leave-to {
  opacity: 0;
  transform: translateY(4px);
}

.practice-map__svg {
  display: block;
  width: 100%;
  max-height: 620px;
  height: auto;
  margin-inline: auto;
  overflow: hidden;
  border-radius: 10px;
}

.practice-map__graticule line {
  stroke: var(--map-grid);
  stroke-width: 1;
  stroke-dasharray: 4 6;
  vector-effect: non-scaling-stroke;
}

.practice-map__graticule text {
  fill: rgba(93, 103, 117, 0.55);
  font-size: 16px;
  font-family: var(--font-sans);
}

.practice-map__compass-ring {
  fill: rgba(255, 255, 255, 0.72);
  stroke: rgba(198, 159, 85, 0.5);
  stroke-width: 1.2;
  vector-effect: non-scaling-stroke;
}

.practice-map__compass text {
  fill: var(--color-navy);
  font-family: var(--font-serif);
  font-size: 17px;
  font-weight: var(--fw-bold);
}

.practice-map__extrusion {
  fill: var(--map-shadow);
  pointer-events: none;
}

.practice-map__district {
  fill: var(--map-district-low);
  stroke: var(--color-white);
  stroke-width: 1.5;
  vector-effect: non-scaling-stroke;
  cursor: pointer;
  outline: none;
  animation: district-in 620ms var(--ease) backwards;
  animation-delay: calc(var(--map-index) * 32ms);
  transition:
    fill 260ms var(--ease),
    stroke 220ms var(--ease),
    stroke-width 220ms var(--ease),
    opacity 260ms var(--ease);
}

.practice-map__district.is-heat-empty {
  fill: var(--map-district-empty);
}

.practice-map__district.is-heat-low {
  fill: var(--map-district-low);
}

.practice-map__district.is-heat-mid {
  fill: var(--map-district-mid);
}

.practice-map__district.is-heat-high {
  fill: var(--map-district-high);
}

.practice-map__district:hover {
  fill: var(--map-district-hover);
  stroke: var(--color-crimson);
}

.practice-map__district.is-dimmed {
  opacity: 0.42;
}

.practice-map__district.is-route-hit {
  fill: #f6e8e8;
  stroke: rgba(164, 29, 41, 0.55);
  stroke-width: 1.8;
}

.practice-map__district.is-selected {
  fill: var(--color-crimson-soft);
  stroke: var(--color-crimson);
  stroke-width: 2.6;
  opacity: 1;
}

.practice-map__district:focus-visible {
  stroke: var(--color-crimson);
  stroke-width: 3;
}

/* 全景赋能飞线 */
.practice-map__arc {
  fill: none;
  stroke-width: 1.8;
  stroke-opacity: 0.55;
  stroke-dasharray: 8 8;
  vector-effect: non-scaling-stroke;
  pointer-events: none;
  animation: arc-stream 2.8s linear infinite;
}

/* 队伍轨迹路径 */
.practice-map__route-base {
  fill: none;
  stroke: rgba(164, 29, 41, 0.22);
  stroke-width: 5;
  stroke-linecap: round;
  vector-effect: non-scaling-stroke;
}

.practice-map__route-flow {
  fill: none;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-dasharray: 12 8;
  vector-effect: non-scaling-stroke;
  animation: arc-stream 1.8s linear infinite;
}

.practice-map__badge {
  pointer-events: none;
  transition: opacity 240ms var(--ease);
  animation: badge-in 480ms var(--ease) backwards;
  animation-delay: calc(140ms + var(--map-index) * 30ms);
}

.practice-map__badge.is-dimmed {
  opacity: 0.36;
}

.practice-map__label {
  fill: var(--color-navy);
  font-family: var(--font-serif);
  font-size: 22px;
  font-weight: var(--fw-semibold);
  paint-order: stroke fill;
  stroke: rgba(255, 255, 255, 0.92);
  stroke-width: 3.6px;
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
  animation-delay: calc(220ms + var(--map-index) * 30ms);
}

.practice-map__badge-bg {
  fill: var(--color-white);
  stroke: var(--color-gold);
  stroke-width: 1.6;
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
  font-size: 17px;
  font-weight: var(--fw-bold);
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
  animation: marker-in 320ms var(--ease-spring) backwards;
  animation-delay: calc(var(--site-index) * 24ms);
  transition: transform 220ms var(--ease);
}

.practice-map__site:hover .practice-map__marker,
.practice-map__site.is-selected .practice-map__marker {
  transform: scale(1.18);
}

.practice-map__dot {
  fill: var(--site-color, var(--color-crimson));
  stroke: var(--color-white);
  stroke-width: 2.2;
  vector-effect: non-scaling-stroke;
  transition:
    fill 200ms var(--ease),
    stroke 200ms var(--ease);
}

.practice-map__site.is-selected .practice-map__dot {
  fill: var(--color-gold-deep);
  stroke: var(--color-navy);
}

.practice-map__step-text {
  fill: var(--color-white);
  font-family: var(--font-serif);
  font-size: 16px;
  font-weight: var(--fw-bold);
}

.practice-map__ring {
  fill: rgba(255, 255, 255, 0.85);
  stroke: var(--color-gold);
  stroke-width: 1.8;
  vector-effect: non-scaling-stroke;
}

.practice-map__pulse {
  fill: none;
  stroke: var(--site-color, var(--color-crimson));
  stroke-width: 1.6;
  vector-effect: non-scaling-stroke;
  opacity: 0;
  transform-box: fill-box;
  transform-origin: center;
  animation: marker-pulse 2.4s ease-out infinite;
}

.practice-map__pulse.is-always {
  stroke: var(--color-gold-deep);
  animation-duration: 1.7s;
}

/* 底部快捷区县条 */
.sandtable__quickbar {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 10px 14px;
  border-top: 1px solid var(--line);
  background: var(--bg-surface-muted);
}

@media (max-width: 640px) {
  .sandtable__quickbar {
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: none;
  }
}

.sandtable__quickbar::-webkit-scrollbar {
  display: none;
}

.sandtable__qchip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
  padding: 5px 11px;
  border: 1px solid var(--line);
  border-radius: var(--radius-pill);
  background: var(--color-white);
  color: var(--text-secondary);
  font-size: var(--fs-12);
  font-weight: var(--fw-medium);
  transition:
    border-color var(--dur-micro) var(--ease),
    background-color var(--dur-micro) var(--ease),
    color var(--dur-micro) var(--ease);
}

.sandtable__qchip:hover:not(:disabled):not(.is-active) {
  border-color: var(--color-crimson);
  color: var(--color-crimson);
}

.sandtable__qchip.is-active {
  border-color: var(--color-crimson);
  background: var(--color-crimson);
  color: var(--color-white);
}

.sandtable__qchip:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.sandtable__qcount {
  font-family: var(--font-serif);
  font-weight: var(--fw-semibold);
  opacity: 0.82;
}

.sandtable__footer {
  padding: 10px 16px 12px;
  border-top: 1px solid var(--line);
  background: var(--color-white);
}

.sandtable__legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: var(--fs-12);
  color: var(--text-secondary);
}

.sandtable__legend-group {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.sandtable__legend-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.sandtable__swatch {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}

.sandtable__legend-heat {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--text-muted);
}

.sandtable__legend-heat i {
  display: inline-block;
  width: 14px;
  height: 8px;
  border-radius: 2px;
}

.practice-map__note {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--line);
  color: var(--text-muted);
  font-size: 11px;
  line-height: 1.5;
}

@keyframes district-in {
  from {
    opacity: 0;
    transform: translate3d(0, 6px, 0);
  }

  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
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

@keyframes marker-pulse {
  0% {
    opacity: 0.65;
    transform: scale(0.6);
  }

  75%,
  100% {
    opacity: 0;
    transform: scale(1.85);
  }
}

@keyframes arc-stream {
  from {
    stroke-dashoffset: 32;
  }

  to {
    stroke-dashoffset: 0;
  }
}

@keyframes dot-blink {
  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.25;
  }
}

@media (max-width: 768px) {
  .sandtable__toolbar {
    padding: 10px 12px;
  }

  .sandtable__modes {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
  }

  .sandtable__mode {
    padding: 6px 6px;
    font-size: 12px;
    text-align: center;
  }

  .sandtable__controls {
    width: 100%;
    justify-content: space-between;
  }

  .sandtable__select {
    flex: 1;
    max-width: none;
  }

  .sandtable__hud {
    display: none;
  }

  .practice-map__svg {
    max-height: 52svh;
  }
}
</style>
