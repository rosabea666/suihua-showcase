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
  </Teleport>
</template>

<style scoped>
@keyframes drawer-fade {
  from {
    opacity: 0;
  }
}

@keyframes drawer-rise {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
}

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
  background: rgba(26, 29, 33, 0.45);
  animation: drawer-fade var(--dur-panel) var(--ease) both;
}

.drawer__panel {
  position: relative;
  width: min(480px, 100%);
  height: 100%;
  padding: var(--space-8) var(--space-6);
  overflow-y: auto;
  background: var(--bg-paper);
  animation: drawer-rise var(--dur-panel) var(--ease) both;
}

.drawer__close {
  margin-left: auto;
}

.drawer__cover {
  width: 100%;
  margin-top: var(--space-4);
  border-radius: var(--radius-card);
  aspect-ratio: 16 / 10;
  background: var(--bg-paper-alt);
  object-fit: cover;
}

.drawer__name {
  margin-top: var(--space-5);
  font-size: var(--fs-24);
}

.drawer__meta {
  margin-top: var(--space-2);
  color: var(--text-muted);
  font-size: var(--fs-14);
}

.drawer__facts {
  display: grid;
  gap: var(--space-2);
  margin-top: var(--space-4);
  padding-block: var(--space-4);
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
  margin-top: var(--space-4);
}

.drawer__heading {
  margin-top: var(--space-6);
  font-size: var(--fs-18);
}

.drawer__list {
  display: grid;
  gap: var(--space-3);
  margin-top: var(--space-3);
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
