<script setup>
import { useSiteData } from '../composables/useSiteData.js'
import { useFilters } from '../composables/useFilters.js'

const { chartItems, teams } = useSiteData()
const { selectedTaskId, selectTask, visibleTeams } = useFilters()
</script>

<template>
  <div class="filter-bar">
    <div class="filter-bar__chips" role="group" aria-label="按任务筛选">
      <button
        type="button"
        class="chip"
        :class="{ 'is-active': selectedTaskId === '' }"
        @click="selectTask('')"
      >
        全部<span class="chip__count">{{ teams.length }}</span>
      </button>
      <button
        v-for="item in chartItems"
        :key="item.id"
        type="button"
        class="chip"
        :class="{ 'is-active': selectedTaskId === item.id }"
        @click="selectTask(item.id)"
      >
        {{ item.name }}<span class="chip__count">{{ item.count }}</span>
      </button>
    </div>
    <p class="filter-bar__summary">当前显示 {{ visibleTeams.length }} 支队伍，地图同步筛选</p>
  </div>
</template>

<style scoped>
.filter-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  margin-block: var(--space-8) var(--space-10);
}

.filter-bar__chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.filter-bar__summary {
  color: var(--text-muted);
  font-size: var(--fs-14);
}
</style>
