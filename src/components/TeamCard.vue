<script setup>
import { computed } from 'vue'
import { useSiteData } from '../composables/useSiteData.js'
import { useFilters } from '../composables/useFilters.js'
import { useSectionScroll } from '../composables/useSectionScroll.js'
import { assetUrl } from '../utils/assetUrl.js'
import { SECTION } from '../config.js'

const props = defineProps({
  team: { type: Object, required: true },
})

const { tasksById, visitsByTeam, sitesById } = useSiteData()
const { openTeam, selectRouteTeam } = useFilters()
const { scrollTo } = useSectionScroll()

const task = computed(() => tasksById.get(props.team.taskId))
const teamVisits = computed(() => visitsByTeam.get(props.team.id) ?? [])
const districts = computed(() => [
  ...new Set(teamVisits.value.map((visit) => sitesById.get(visit.siteId)?.district).filter(Boolean)),
])

function locateOnMap() {
  selectRouteTeam(props.team.id)
  scrollTo(SECTION.map)
}
</script>

<template>
  <article
    class="team-card"
    :style="{
      '--card-accent': task?.theme?.color ?? '#9e1b24',
      '--card-soft': task?.theme?.soft ?? '#fcf1f1',
    }"
  >
    <div class="team-card__media" @click="openTeam(team.id)">
      <img
        class="team-card__cover"
        :src="assetUrl(team.cover)"
        :alt="`${team.name} 封面`"
        loading="lazy"
      />
      <span v-if="task" class="team-card__task-pill">{{ task.name }}</span>
      <span v-if="teamVisits.length" class="team-card__visit-pill">
        到访 {{ teamVisits.length }} 个点位
      </span>
    </div>

    <div class="team-card__body">
      <button type="button" class="team-card__title-btn" @click="openTeam(team.id)">
        <h4 class="team-card__name">{{ team.name }}</h4>
      </button>

      <p class="team-card__meta">
        <span>{{ team.college }}</span>
        <span>·</span>
        <span>{{ team.leader }}</span>
        <span>·</span>
        <span>{{ team.memberCount }} 人</span>
      </p>

      <p class="team-card__summary">{{ team.summary }}</p>

      <div v-if="districts.length" class="team-card__districts">
        <span v-for="d in districts" :key="d" class="team-card__district">{{ d }}</span>
      </div>

      <div class="team-card__footer">
        <button type="button" class="team-card__more" @click="openTeam(team.id)">
          <span>查看成果详情</span>
          <span class="team-card__arrow" aria-hidden="true">→</span>
        </button>
        <button
          v-if="teamVisits.length"
          type="button"
          class="team-card__map-btn"
          title="在实践地图中查看该队轨迹"
          @click="locateOnMap"
        >
          地图轨迹
        </button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.team-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--color-white);
  box-shadow: var(--shadow-xs);
  transition:
    transform var(--dur-panel) var(--ease),
    border-color var(--dur-micro) var(--ease),
    box-shadow var(--dur-panel) var(--ease);
}

.team-card:hover,
.team-card:focus-within {
  border-color: color-mix(in srgb, var(--card-accent) 42%, var(--color-gold));
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
}

.team-card__media {
  position: relative;
  overflow: hidden;
  aspect-ratio: 16 / 9;
  background: var(--bg-paper-alt);
  cursor: pointer;
}

.team-card__cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 560ms var(--ease);
}

.team-card:hover .team-card__cover {
  transform: scale(1.045);
}

.team-card__task-pill {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 3px 10px;
  border-radius: var(--radius-pill);
  background: var(--card-accent);
  color: var(--color-white);
  font-size: 11px;
  font-weight: var(--fw-semibold);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.22);
}

.team-card__visit-pill {
  position: absolute;
  right: 10px;
  bottom: 10px;
  padding: 3px 9px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: var(--radius-pill);
  background: rgba(18, 33, 54, 0.78);
  color: var(--color-white);
  font-size: 11px;
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
}

.team-card__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  padding: var(--space-4) var(--space-4) var(--space-4);
}

.team-card__title-btn {
  padding: 0;
  border: 0;
  background: none;
  text-align: left;
}

.team-card__name {
  color: var(--color-navy);
  font-size: var(--fs-18);
  font-weight: var(--fw-semibold);
  line-height: 1.32;
  transition: color var(--dur-micro) var(--ease);
}

.team-card:hover .team-card__name {
  color: var(--card-accent);
}

.team-card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  color: var(--text-muted);
  font-size: var(--fs-13);
}

.team-card__summary {
  display: -webkit-box;
  overflow: hidden;
  color: var(--text-secondary);
  font-size: var(--fs-14);
  line-height: 1.6;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.team-card__districts {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.team-card__district {
  padding: 2px 8px;
  border-radius: var(--radius-tag);
  background: var(--card-soft);
  color: var(--card-accent);
  font-size: 11px;
  font-weight: var(--fw-medium);
}

.team-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  padding-top: var(--space-3);
  border-top: 1px solid var(--line);
}

.team-card__more {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-crimson);
  font-size: var(--fs-14);
  font-weight: var(--fw-semibold);
}

.team-card__arrow {
  display: inline-block;
  transition: transform var(--dur-micro) var(--ease);
}

.team-card:hover .team-card__arrow {
  transform: translateX(4px);
}

.team-card__map-btn {
  padding: 4px 10px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-pill);
  background: var(--bg-surface-muted);
  color: var(--text-secondary);
  font-size: var(--fs-12);
  font-weight: var(--fw-medium);
  transition:
    border-color var(--dur-micro) var(--ease),
    background-color var(--dur-micro) var(--ease),
    color var(--dur-micro) var(--ease);
}

.team-card__map-btn:hover {
  border-color: var(--color-crimson);
  background: var(--color-crimson-soft);
  color: var(--color-crimson);
}
</style>
