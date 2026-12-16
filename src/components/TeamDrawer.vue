<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useSiteData } from '../composables/useSiteData.js'
import { useFilters } from '../composables/useFilters.js'
import { assetUrl } from '../utils/assetUrl.js'
import { formatDate, formatPeriod } from '../utils/format.js'

const { tasksById, partnersById, sitesById, visitsByTeam } = useSiteData()
const { activeTeam, closeTeam } = useFilters()

const panel = ref(null)

const details = computed(() => {
  const team = activeTeam.value
  if (!team) return null
  return {
    ...team,
    taskName: tasksById.get(team.taskId)?.name ?? '',
    partners: team.partnerIds.map((id) => partnersById.get(id)).filter(Boolean),
    visits: (visitsByTeam.get(team.id) ?? []).map((visit) => ({
      ...visit,
      siteName: sitesById.get(visit.siteId)?.name ?? visit.siteId,
      district: sitesById.get(visit.siteId)?.district ?? '',
    })),
  }
})

// 打开时锁住页面滚动，并把焦点移进面板，Esc 可关闭
watch(activeTeam, async (team) => {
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
  document.body.style.overflow = ''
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
        >
          <button type="button" class="btn btn--ghost btn--small drawer__close" @click="closeTeam">
            关闭
          </button>
          <img class="drawer__cover" :src="assetUrl(details.cover)" :alt="`${details.name} 封面`" />
          <h2 class="drawer__name">{{ details.name }}</h2>
          <p class="drawer__meta">{{ details.taskName }} · {{ details.college }}</p>
          <dl class="drawer__facts">
            <div>
              <dt>队长</dt>
              <dd>{{ details.leader }}</dd>
            </div>
            <div>
              <dt>队员</dt>
              <dd>{{ details.memberCount }} 人</dd>
            </div>
            <div>
              <dt>实践时间</dt>
              <dd>{{ formatPeriod(details.period) }}</dd>
            </div>
          </dl>
          <p class="drawer__summary">{{ details.summary }}</p>

          <h3 class="drawer__heading">主要成果</h3>
          <ul class="drawer__list">
            <li v-for="achievement in details.achievements" :key="achievement">{{ achievement }}</li>
          </ul>

          <h3 class="drawer__heading">对接单位</h3>
          <ul class="drawer__list">
            <li v-for="partner in details.partners" :key="partner.id">
              {{ partner.name }}
              <span class="drawer__muted">{{ partner.type }} · {{ partner.district }}</span>
            </li>
          </ul>

          <h3 class="drawer__heading">实践点位与作用</h3>
          <ul class="drawer__list">
            <li v-for="visit in details.visits" :key="visit.id">
              <p class="drawer__visit-title">
                {{ visit.siteName }}
                <span class="drawer__muted">{{ visit.district }} · {{ formatDate(visit.date) }}</span>
              </p>
              <p class="drawer__muted">{{ visit.role }}</p>
            </li>
          </ul>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drawer {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: flex;
  justify-content: flex-end;
}

.drawer__backdrop {
  position: absolute;
  inset: 0;
  background: var(--backdrop);
  opacity: 1;
  transition: opacity var(--dur-panel) var(--ease);
}

.drawer__panel {
  position: relative;
  width: min(460px, 100%);
  height: 100%;
  padding: var(--space-6);
  overflow-y: auto;
  background: var(--bg-paper);
  box-shadow: -24px 0 60px -34px rgba(26, 29, 33, 0.55);
  opacity: 1;
  transform: translate3d(0, 0, 0);
  transition:
    opacity var(--dur-panel) var(--ease),
    transform 360ms var(--ease);
  will-change: opacity, transform;
}

.drawer-enter-from .drawer__backdrop,
.drawer-leave-to .drawer__backdrop {
  opacity: 0;
}

.drawer-enter-from .drawer__panel,
.drawer-leave-to .drawer__panel {
  opacity: 0;
  transform: translate3d(32px, 0, 0);
}

.drawer__close {
  margin-left: auto;
}

.drawer__cover {
  width: 100%;
  margin-top: var(--space-3);
  border-radius: var(--radius-card);
  aspect-ratio: 16 / 9;
  background: var(--bg-paper-alt);
  object-fit: cover;
}

.drawer__name {
  margin-top: var(--space-4);
  font-size: var(--fs-24);
}

.drawer__meta {
  margin-top: var(--space-2);
  color: var(--text-muted);
  font-size: var(--fs-14);
}

.drawer__facts {
  display: grid;
  gap: 6px;
  margin-top: var(--space-3);
  padding-block: var(--space-3);
  border-block: 1px solid var(--line);
  font-size: var(--fs-14);
}

.drawer__facts div {
  display: flex;
  gap: var(--space-4);
}

.drawer__facts dt {
  width: 5em;
  color: var(--text-muted);
}

.drawer__summary {
  margin-top: var(--space-3);
}

.drawer__heading {
  margin-top: var(--space-5);
  font-size: var(--fs-18);
}

.drawer__list {
  display: grid;
  gap: 10px;
  margin-top: var(--space-2);
  font-size: var(--fs-14);
}

.drawer__list li {
  padding-left: var(--space-3);
  border-left: 2px solid var(--color-gold);
}

.drawer__visit-title {
  font-weight: var(--fw-semibold);
}

.drawer__muted {
  color: var(--text-muted);
  font-size: var(--fs-12);
}
</style>
