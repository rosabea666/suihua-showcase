<script setup>
import { computed } from 'vue'
import { useSiteData } from '../composables/useSiteData.js'
import { useFilters } from '../composables/useFilters.js'
import { useSectionScroll } from '../composables/useSectionScroll.js'
import { SECTION } from '../config.js'

const { meta, map, tasks, stats, positionedSites } = useSiteData()
const { selectTask, selectDistrict } = useFilters()
const { scrollTo } = useSectionScroll()

const coveragePercent = computed(() =>
  map.districts.length ? Math.round((stats.districtCount / map.districts.length) * 100) : 100,
)

function jumpToTask(taskId) {
  selectTask(taskId)
  scrollTo(SECTION.tasks)
}

function jumpToDistrict(districtName) {
  selectDistrict(districtName)
  scrollTo(SECTION.map)
}
</script>

<template>
  <div class="hero">
    <!-- 政务感与青年科技感融合的矢量底纹 -->
    <div class="hero__backdrop" aria-hidden="true">
      <div class="hero__glow hero__glow--crimson"></div>
      <div class="hero__glow hero__glow--gold"></div>
      <div class="hero__grid"></div>
    </div>

    <div class="container hero__layout">
      <div class="hero__content">
        <div class="hero__pill">
          <span class="hero__pulse" aria-hidden="true"></span>
          <span>{{ meta.heroBadge }}</span>
        </div>

        <h1 class="hero__title">
          <span>{{ meta.siteName }}</span>
          <span class="hero__title-accent">{{ meta.heroAccent }}</span>
        </h1>

        <p class="hero__lead">{{ meta.heroLead }}</p>

        <div class="hero__actions">
          <button
            v-for="action in meta.heroActions"
            :key="action.target"
            type="button"
            class="btn"
            :class="action.primary ? 'btn--gold' : 'btn--glass'"
            @click="scrollTo(action.target)"
          >
            <span>{{ action.label }}</span>
            <span class="hero__btn-arrow" aria-hidden="true">→</span>
          </button>
        </div>

        <div class="hero__quick-tasks" aria-label="快速筛选四大衔接机制">
          <span class="hero__quick-label">四大衔接机制：</span>
          <button
            v-for="task in tasks"
            :key="task.id"
            type="button"
            class="hero__task-tag"
            @click="jumpToTask(task.id)"
          >
            <span class="hero__task-dot" :style="{ background: task.theme.color }"></span>
            <span>{{ task.name }}</span>
          </button>
        </div>
      </div>

      <!-- 右侧：绥化赋能态势数字预览卡（PC 宽屏视觉锚点，移动端自动紧凑呈现） -->
      <div class="hero__visual">
        <div class="hero-card">
          <div class="hero-card__head">
            <div>
              <p class="hero-card__kicker">COUNTY-UNIVERSITY BRIDGE RADAR</p>
              <h2 class="hero-card__title">绥化“强国行”结对态势预览</h2>
            </div>
            <span class="hero-card__badge">覆盖 {{ coveragePercent }}%</span>
          </div>

          <div class="hero-card__map-wrap" @click="scrollTo(SECTION.map)">
            <svg
              class="hero-card__svg"
              :viewBox="map.viewBox"
              role="img"
              aria-label="绥化市实践点位分布缩略预览"
            >
              <g class="hero-card__districts">
                <path
                  v-for="district in map.districts"
                  :key="district.name"
                  class="hero-card__district"
                  :d="district.d"
                  @click.stop="jumpToDistrict(district.name)"
                />
              </g>
              <!-- 中心向各县市区的微光连线 -->
              <g class="hero-card__arcs" aria-hidden="true">
                <line
                  v-for="(site, idx) in positionedSites"
                  :key="`line-${site.id}`"
                  class="hero-card__arc"
                  :style="{ '--arc-delay': `${idx * 180}ms` }"
                  :x1="positionedSites[0]?.x ?? 560"
                  :y1="positionedSites[0]?.y ?? 580"
                  :x2="site.x"
                  :y2="site.y"
                />
              </g>
              <g class="hero-card__points" aria-hidden="true">
                <g v-for="(site, idx) in positionedSites" :key="site.id">
                  <circle
                    class="hero-card__ping"
                    :cx="site.x"
                    :cy="site.y"
                    r="20"
                    :stroke="site.primaryColor"
                    :style="{ animationDelay: `${idx * 240}ms` }"
                  />
                  <circle
                    class="hero-card__dot"
                    :cx="site.x"
                    :cy="site.y"
                    r="11"
                    :fill="site.primaryColor"
                  />
                </g>
              </g>
            </svg>
          </div>

          <div class="hero-card__foot">
            <div class="hero-card__meta">
              <span>{{ stats.districtCount }} 个县市区联动</span>
              <span>·</span>
              <span>前期调研 {{ meta.surveyAnchor.students }} 学生</span>
            </div>
            <button type="button" class="hero-card__link" @click="scrollTo(SECTION.map)">
              展开结对沙盘 →
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  padding-block: clamp(40px, 5.2vw, 72px) clamp(76px, 8vw, 108px);
  background:
    radial-gradient(ellipse 68% 85% at 82% 24%, rgba(164, 29, 41, 0.56), transparent 64%),
    radial-gradient(ellipse 52% 65% at 14% 88%, rgba(198, 159, 85, 0.2), transparent 60%),
    linear-gradient(132deg, #0f1b2d 0%, #1c283d 42%, #4a121c 80%, #6d1520 100%);
  color: var(--color-white);
}

.hero__backdrop {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.hero__grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(231, 207, 154, 0.055) 1px, transparent 1px),
    linear-gradient(90deg, rgba(231, 207, 154, 0.055) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: radial-gradient(ellipse 85% 80% at 60% 45%, #000 35%, transparent 100%);
}

.hero__glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(72px);
  opacity: 0.42;
  animation: hero-float 11s ease-in-out infinite alternate;
}

.hero__glow--crimson {
  top: -120px;
  right: 8%;
  width: 420px;
  height: 420px;
  background: rgba(186, 36, 49, 0.55);
}

.hero__glow--gold {
  bottom: -140px;
  left: 6%;
  width: 360px;
  height: 360px;
  background: rgba(198, 159, 85, 0.32);
  animation-delay: -4s;
}

.hero__layout {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(300px, 0.85fr);
  align-items: center;
  gap: clamp(28px, 4vw, 56px);
}

.hero__pill,
.hero__title,
.hero__lead,
.hero__actions,
.hero__quick-tasks,
.hero__visual {
  animation: hero-in 680ms var(--ease) both;
}

.hero__pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border: 1px solid rgba(231, 207, 154, 0.34);
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.08);
  color: var(--color-gold-light);
  font-size: var(--fs-13);
  font-weight: var(--fw-medium);
  letter-spacing: 0.04em;
  animation-delay: 40ms;
}

.hero__pulse {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-gold-light);
  box-shadow: 0 0 0 0 rgba(231, 207, 154, 0.65);
  animation: dot-pulse 2.2s ease-out infinite;
}

.hero__title {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: var(--space-4);
  font-size: var(--fs-56);
  font-weight: var(--fw-bold);
  letter-spacing: 0.01em;
  color: var(--color-white);
  animation-delay: 110ms;
}

.hero__title-accent {
  background: linear-gradient(90deg, #f3deb0 0%, #d5ad62 55%, #ffffff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-size: clamp(24px, 3vw, 36px);
  font-weight: var(--fw-semibold);
}

.hero__lead {
  max-width: 40em;
  margin-top: var(--space-4);
  color: rgba(242, 240, 234, 0.86);
  font-size: clamp(15px, 1.25vw, 17px);
  line-height: 1.78;
  animation-delay: 180ms;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin-top: var(--space-6);
  animation-delay: 250ms;
}

.hero__btn-arrow {
  transition: transform var(--dur-micro) var(--ease);
}

.btn:hover .hero__btn-arrow {
  transform: translateX(3px);
}

.hero__quick-tasks {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: var(--space-6);
  padding-top: var(--space-4);
  border-top: 1px solid rgba(255, 255, 255, 0.14);
  animation-delay: 320ms;
}

.hero__quick-label {
  color: rgba(231, 207, 154, 0.85);
  font-size: var(--fs-13);
}

.hero__task-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.92);
  font-size: var(--fs-13);
  transition:
    background-color var(--dur-micro) var(--ease),
    border-color var(--dur-micro) var(--ease),
    transform var(--dur-micro) var(--ease);
}

.hero__task-tag:hover {
  border-color: rgba(231, 207, 154, 0.65);
  background: rgba(255, 255, 255, 0.16);
  transform: translateY(-1px);
}

.hero__task-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  box-shadow: 0 0 0 1.5px rgba(255, 255, 255, 0.55);
}

/* 右侧态势预览卡 */
.hero__visual {
  animation-delay: 220ms;
}

.hero-card {
  padding: var(--space-5);
  border: 1px solid rgba(231, 207, 154, 0.28);
  border-radius: var(--radius-panel);
  background: linear-gradient(160deg, rgba(255, 255, 255, 0.12) 0%, rgba(15, 27, 45, 0.45) 100%);
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);
  box-shadow: 0 24px 60px -28px rgba(0, 0, 0, 0.55);
}

.hero-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
}

.hero-card__kicker {
  color: rgba(231, 207, 154, 0.78);
  font-size: 11px;
  letter-spacing: 0.14em;
}

.hero-card__title {
  margin-top: 2px;
  color: var(--color-white);
  font-size: var(--fs-18);
}

.hero-card__badge {
  flex-shrink: 0;
  padding: 4px 10px;
  border: 1px solid rgba(231, 207, 154, 0.42);
  border-radius: var(--radius-pill);
  background: rgba(198, 159, 85, 0.2);
  color: var(--color-gold-light);
  font-size: var(--fs-12);
  font-weight: var(--fw-semibold);
}

.hero-card__map-wrap {
  margin-top: var(--space-3);
  padding: var(--space-2);
  border-radius: 12px;
  background: rgba(10, 18, 30, 0.32);
  cursor: pointer;
}

.hero-card__svg {
  display: block;
  width: 100%;
  max-height: 280px;
  margin-inline: auto;
  overflow: visible;
}

.hero-card__district {
  fill: rgba(255, 255, 255, 0.1);
  stroke: rgba(231, 207, 154, 0.45);
  stroke-width: 1.4;
  vector-effect: non-scaling-stroke;
  transition: fill 220ms var(--ease);
}

.hero-card__district:hover {
  fill: rgba(231, 207, 154, 0.34);
}

.hero-card__arc {
  stroke: rgba(231, 207, 154, 0.48);
  stroke-width: 1.5;
  stroke-dasharray: 8 10;
  vector-effect: non-scaling-stroke;
  animation: arc-flow 3.2s linear infinite;
  animation-delay: var(--arc-delay, 0ms);
}

.hero-card__dot {
  stroke: #ffffff;
  stroke-width: 2;
  vector-effect: non-scaling-stroke;
}

.hero-card__ping {
  fill: none;
  stroke-width: 1.6;
  vector-effect: non-scaling-stroke;
  transform-box: fill-box;
  transform-origin: center;
  animation: radar-ping 2.6s ease-out infinite;
}

.hero-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  margin-top: var(--space-3);
  padding-top: var(--space-3);
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  font-size: var(--fs-12);
}

.hero-card__meta {
  display: flex;
  gap: 6px;
  color: rgba(242, 240, 234, 0.78);
}

.hero-card__link {
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-gold-light);
  font-size: var(--fs-13);
  font-weight: var(--fw-semibold);
}

.hero-card__link:hover {
  text-decoration: underline;
}

@keyframes hero-in {
  from {
    opacity: 0;
    transform: translate3d(0, 16px, 0);
  }

  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

@keyframes hero-float {
  from {
    transform: translate3d(0, 0, 0) scale(1);
  }

  to {
    transform: translate3d(18px, -16px, 0) scale(1.08);
  }
}

@keyframes dot-pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(231, 207, 154, 0.7);
  }

  70%,
  100% {
    box-shadow: 0 0 0 10px rgba(231, 207, 154, 0);
  }
}

@keyframes arc-flow {
  from {
    stroke-dashoffset: 36;
  }

  to {
    stroke-dashoffset: 0;
  }
}

@keyframes radar-ping {
  0% {
    opacity: 0.75;
    transform: scale(0.55);
  }

  75%,
  100% {
    opacity: 0;
    transform: scale(1.7);
  }
}

@media (max-width: 960px) {
  .hero__layout {
    grid-template-columns: 1fr;
    gap: var(--space-6);
  }

  .hero-card__svg {
    max-height: 220px;
  }
}

@media (max-width: 640px) {
  .hero {
    padding-block: 28px 60px;
  }

  .hero__actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }

  .hero__actions .btn {
    padding-inline: 12px;
    font-size: var(--fs-14);
  }

  .hero-card {
    padding: var(--space-4);
  }

  .hero-card__svg {
    max-height: 180px;
  }
}
</style>
