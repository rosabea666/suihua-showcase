<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useSiteData } from '../composables/useSiteData.js'
import { useFilters } from '../composables/useFilters.js'
import { useSectionScroll } from '../composables/useSectionScroll.js'
import { assetUrl } from '../utils/assetUrl.js'
import { formatDate, formatPeriod } from '../utils/format.js'
import { SECTION } from '../config.js'

const { tasksById, partnersById, sitesById, visitsByTeam } = useSiteData()
const { activeTeam, closeTeam, selectRouteTeam, selectDistrict, selectSite } = useFilters()
const { scrollTo } = useSectionScroll()

const panel = ref(null)

const details = computed(() => {
  const team = activeTeam.value
  if (!team) return null
  const task = tasksById.get(team.taskId)
  return {
    ...team,
    taskName: task?.name ?? '',
    taskTheme: task?.theme ?? { color: '#9e1b24', soft: '#fcf1f1' },
    partners: team.partnerIds.map((id) => partnersById.get(id)).filter(Boolean),
    visits: (visitsByTeam.get(team.id) ?? [])
      .slice()
      .sort((a, b) => (a.date < b.date ? -1 : 1))
      .map((visit) => ({
        ...visit,
        siteName: sitesById.get(visit.siteId)?.name ?? visit.siteId,
        district: sitesById.get(visit.siteId)?.district ?? '',
      })),
  }
})

function viewTeamRouteOnMap() {
  if (!details.value) return
  const id = details.value.id
  closeTeam()
  selectRouteTeam(id)
  scrollTo(SECTION.map)
}

function jumpToSite(visit) {
  closeTeam()
  if (visit.district) selectDistrict(visit.district)
  selectSite(visit.siteId)
  scrollTo(SECTION.map)
}

watch(activeTeam, async (team) => {
  if (typeof document === 'undefined') return
  document.body.style.overflow = team ? 'hidden' : ''
  if (!team) return
  await nextTick()
  panel.value?.focus()
})

function onKeydown(event) {
  if (event.key === 'Escape') closeTeam()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (typeof document !== 'undefined') document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer">
      <div v-if="details" class="drawer">
        <div class="drawer__backdrop" @click="closeTeam"></div>
        <aside
          ref="panel"
          class="drawer__panel"
          role="dialog"
          aria-modal="true"
          :aria-label="details.name"
          tabindex="-1"
          :style="{
            '--drawer-accent': details.taskTheme.color,
            '--drawer-soft': details.taskTheme.soft,
          }"
        >
          <div class="drawer__drag-bar" aria-hidden="true"><span></span></div>

          <header class="drawer__topbar">
            <span class="drawer__task-tag">{{ details.taskName }}</span>
            <button type="button" class="btn btn--ghost btn--small" @click="closeTeam">
              关闭 Esc
            </button>
          </header>

          <div class="drawer__body">
            <img class="drawer__cover" :src="assetUrl(details.cover)" :alt="`${details.name} 封面`" />
            <h2 class="drawer__name">{{ details.name }}</h2>
            <p class="drawer__college">{{ details.college }} · 实践周期 {{ formatPeriod(details.period) }}</p>

            <div class="drawer__kpi">
              <div>
                <span>队长</span>
                <strong>{{ details.leader }}</strong>
              </div>
              <div>
                <span>成员规模</span>
                <strong>{{ details.memberCount }} 人</strong>
              </div>
              <div>
                <span>走访点位</span>
                <strong>{{ details.visits.length }} 处</strong>
              </div>
            </div>

            <p class="drawer__summary">{{ details.summary }}</p>

            <button
              v-if="details.visits.length"
              type="button"
              class="btn btn--primary drawer__map-cta"
              @click="viewTeamRouteOnMap"
            >
              在实践地图中演示该队足迹轨迹 →
            </button>

            <section class="drawer__section">
              <h3 class="drawer__heading">主要成果</h3>
              <ul class="drawer__achievements">
                <li v-for="achievement in details.achievements" :key="achievement">
                  <span class="drawer__check" aria-hidden="true">✓</span>
                  <span>{{ achievement }}</span>
                </li>
              </ul>
            </section>

            <section class="drawer__section">
              <h3 class="drawer__heading">对接单位</h3>
              <ul class="drawer__partners">
                <li v-for="partner in details.partners" :key="partner.id" class="drawer__partner-card">
                  <p class="drawer__partner-name">{{ partner.name }}</p>
                  <p class="drawer__muted">{{ partner.type }} · {{ partner.district }}</p>
                </li>
              </ul>
            </section>

            <section class="drawer__section">
              <h3 class="drawer__heading">实践点位与作用</h3>
              <ol class="drawer__timeline">
                <li v-for="(visit, idx) in details.visits" :key="visit.id">
                  <span class="drawer__step">0{{ idx + 1 }}</span>
                  <div class="drawer__visit-card">
                    <div class="drawer__visit-head">
                      <button type="button" class="link drawer__visit-link" @click="jumpToSite(visit)">
                        {{ visit.siteName }}
                      </button>
                      <span class="drawer__muted">{{ visit.district }} · {{ formatDate(visit.date) }}</span>
                    </div>
                    <p class="drawer__visit-role">{{ visit.role }}</p>
                  </div>
                </li>
              </ol>
            </section>
          </div>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drawer {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  justify-content: flex-end;
}

.drawer__backdrop {
  position: absolute;
  inset: 0;
  background: var(--backdrop);
  -webkit-backdrop-filter: blur(4px);
  backdrop-filter: blur(4px);
  transition: opacity var(--dur-panel) var(--ease);
}

.drawer__panel {
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(500px, 100%);
  height: 100%;
  background: var(--bg-paper);
  box-shadow: var(--shadow-lg);
  transition:
    opacity var(--dur-panel) var(--ease),
    transform 360ms var(--ease);
  will-change: opacity, transform;
}

.drawer__drag-bar {
  display: none;
}

.drawer__topbar {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4) var(--space-6);
  border-bottom: 1px solid var(--line);
  background: rgba(247, 245, 240, 0.94);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}

.drawer__task-tag {
  padding: 4px 12px;
  border-radius: var(--radius-pill);
  background: var(--drawer-accent);
  color: var(--color-white);
  font-size: var(--fs-13);
  font-weight: var(--fw-semibold);
}

.drawer__body {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-5) var(--space-6) var(--space-8);
}

.drawer__cover {
  width: 100%;
  border-radius: var(--radius-card);
  aspect-ratio: 16 / 9;
  background: var(--bg-paper-alt);
  object-fit: cover;
  box-shadow: var(--shadow-xs);
}

.drawer__name {
  margin-top: var(--space-4);
  color: var(--color-navy);
  font-size: var(--fs-24);
}

.drawer__college {
  margin-top: 4px;
  color: var(--text-muted);
  font-size: var(--fs-13);
}

.drawer__kpi {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: var(--space-4);
  padding: 12px;
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--color-white);
}

.drawer__kpi div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.drawer__kpi span {
  color: var(--text-muted);
  font-size: var(--fs-12);
}

.drawer__kpi strong {
  color: var(--color-navy);
  font-size: var(--fs-15);
}

.drawer__summary {
  margin-top: var(--space-4);
  color: var(--text-secondary);
  font-size: var(--fs-15);
}

.drawer__map-cta {
  width: 100%;
  margin-top: var(--space-4);
}

.drawer__section {
  margin-top: var(--space-6);
}

.drawer__heading {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--color-navy);
  font-size: var(--fs-18);
}

.drawer__heading::before {
  content: '';
  width: 4px;
  height: 16px;
  border-radius: 2px;
  background: var(--drawer-accent);
}

.drawer__achievements {
  display: grid;
  gap: 8px;
  margin-top: var(--space-3);
}

.drawer__achievements li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--color-white);
  font-size: var(--fs-14);
}

.drawer__check {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--drawer-soft);
  color: var(--drawer-accent);
  font-size: 12px;
  font-weight: var(--fw-bold);
}

.drawer__partners {
  display: grid;
  gap: 8px;
  margin-top: var(--space-3);
}

.drawer__partner-card {
  padding: 10px 14px;
  border: 1px solid var(--line);
  border-left: 3px solid var(--color-gold);
  border-radius: 10px;
  background: var(--color-white);
}

.drawer__partner-name {
  color: var(--text-main);
  font-size: var(--fs-14);
  font-weight: var(--fw-semibold);
}

.drawer__timeline {
  display: grid;
  gap: 12px;
  margin-top: var(--space-3);
}

.drawer__timeline li {
  display: grid;
  grid-template-columns: 32px 1fr;
  gap: 10px;
  align-items: start;
}

.drawer__step {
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

.drawer__visit-card {
  padding: 10px 14px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--color-white);
}

.drawer__visit-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 6px;
}

.drawer__visit-link {
  font-size: var(--fs-14);
  text-align: left;
}

.drawer__visit-role {
  margin-top: 6px;
  color: var(--text-secondary);
  font-size: var(--fs-13);
}

.drawer__muted {
  color: var(--text-muted);
  font-size: var(--fs-12);
}

.drawer-enter-from .drawer__backdrop,
.drawer-leave-to .drawer__backdrop {
  opacity: 0;
}

.drawer-enter-from .drawer__panel,
.drawer-leave-to .drawer__panel {
  opacity: 0;
  transform: translate3d(36px, 0, 0);
}

/* 移动端改造成原生质感底部弹出卡片 */
@media (max-width: 640px) {
  .drawer {
    align-items: flex-end;
    justify-content: center;
  }

  .drawer__panel {
    width: 100%;
    height: auto;
    max-height: 88dvh;
    border-radius: 20px 20px 0 0;
  }

  .drawer__drag-bar {
    display: flex;
    justify-content: center;
    padding-top: 10px;
  }

  .drawer__drag-bar span {
    width: 40px;
    height: 4px;
    border-radius: 999px;
    background: rgba(18, 33, 54, 0.2);
  }

  .drawer__topbar {
    padding: 10px 18px;
  }

  .drawer__body {
    padding: 16px 18px calc(24px + env(safe-area-inset-bottom, 0px));
  }

  .drawer-enter-from .drawer__panel,
  .drawer-leave-to .drawer__panel {
    transform: translate3d(0, 48px, 0);
  }
}
</style>
