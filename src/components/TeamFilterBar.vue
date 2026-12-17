<script setup>
import { useSiteData } from '../composables/useSiteData.js'
import { useFilters } from '../composables/useFilters.js'

const { chartItems, teams } = useSiteData()
const {
  selectedTaskId,
  searchQuery,
  teamViewMode,
  visibleTeams,
  selectTask,
  setSearchQuery,
  setTeamViewMode,
} = useFilters()
</script>

<template>
  <div class="filter-bar">
    <div class="filter-bar__top">
      <div class="filter-bar__chips" role="group" aria-label="按任务筛选">
        <button
          type="button"
          class="chip"
          :class="{ 'is-active': selectedTaskId === '' }"
          @click="selectTask('')"
        >
          <span>全部任务</span>
          <span class="chip__count">{{ teams.length }}</span>
        </button>
        <button
          v-for="item in chartItems"
          :key="item.id"
          type="button"
          class="chip"
          :class="{ 'is-active': selectedTaskId === item.id }"
          @click="selectTask(item.id)"
        >
          <span class="chip__dot" :style="{ background: item.theme.color }"></span>
          <span>{{ item.name }}</span>
          <span class="chip__count">{{ item.count }}</span>
        </button>
      </div>

      <div class="filter-bar__tools">
        <label class="filter-search">
          <span class="sr-only">搜索队伍、学院、区县或成果</span>
          <svg class="filter-search__icon" viewBox="0 0 18 18" width="16" height="16" fill="none" aria-hidden="true">
            <circle cx="8" cy="8" r="5.5" stroke="currentColor" stroke-width="1.6" />
            <line x1="12.2" y1="12.2" x2="16" y2="16" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
          </svg>
          <input
            type="search"
            class="filter-search__input"
            :value="searchQuery"
            placeholder="检索队伍、区县或成果…"
            @input="setSearchQuery($event.target.value)"
          />
          <button
            v-if="searchQuery"
            type="button"
            class="filter-search__clear"
            aria-label="清空搜索"
            @click="setSearchQuery('')"
          >
            ×
          </button>
        </label>

        <div class="view-switch" role="group" aria-label="切换展示方式">
          <button
            type="button"
            class="view-switch__btn"
            :class="{ 'is-active': teamViewMode === 'grouped' }"
            @click="setTeamViewMode('grouped')"
          >
            按任务分组
          </button>
          <button
            type="button"
            class="view-switch__btn"
            :class="{ 'is-active': teamViewMode === 'grid' }"
            @click="setTeamViewMode('grid')"
          >
            紧凑总览
          </button>
        </div>
      </div>
    </div>

    <div class="filter-bar__meta">
      <p class="filter-bar__summary">
        当前共展示 <strong>{{ visibleTeams.length }}</strong> 支实践队伍，下方实践地图已同步筛选
      </p>
      <button
        v-if="selectedTaskId || searchQuery"
        type="button"
        class="link filter-bar__reset"
        @click="selectTask(''); setSearchQuery('')"
      >
        重置筛选条件
      </button>
    </div>
  </div>
</template>

<style scoped>
.filter-bar {
  margin-block: var(--space-6) var(--space-6);
  padding: var(--space-4) var(--space-5);
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--color-white);
  box-shadow: var(--shadow-xs);
}

.filter-bar__top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.filter-bar__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-bar__tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.filter-search {
  position: relative;
  display: inline-flex;
  align-items: center;
  min-width: 264px;
}

.filter-search__icon {
  position: absolute;
  left: 12px;
  color: var(--text-muted);
  pointer-events: none;
}

.filter-search__input {
  width: 100%;
  height: 38px;
  padding: 6px 30px 6px 36px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-pill);
  background: var(--bg-surface-muted);
  font-size: var(--fs-14);
  transition:
    border-color var(--dur-micro) var(--ease),
    background-color var(--dur-micro) var(--ease),
    box-shadow var(--dur-micro) var(--ease);
}

.filter-search__input:focus {
  outline: none;
  border-color: var(--color-crimson);
  background: var(--color-white);
  box-shadow: 0 0 0 3px var(--color-crimson-glow);
}

.filter-search__clear {
  position: absolute;
  right: 8px;
  width: 22px;
  height: 22px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: rgba(18, 33, 54, 0.1);
  color: var(--text-secondary);
  line-height: 1;
}

.view-switch {
  display: inline-flex;
  padding: 3px;
  border: 1px solid var(--line);
  border-radius: var(--radius-pill);
  background: var(--bg-paper);
}

.view-switch__btn {
  padding: 5px 12px;
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--text-muted);
  font-size: var(--fs-13);
  font-weight: var(--fw-medium);
  white-space: nowrap;
  transition:
    background-color var(--dur-micro) var(--ease),
    color var(--dur-micro) var(--ease);
}

.view-switch__btn.is-active {
  background: var(--color-navy);
  color: var(--color-white);
}

.filter-bar__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: var(--space-3);
  padding-top: var(--space-3);
  border-top: 1px solid var(--line);
}

.filter-bar__summary {
  color: var(--text-muted);
  font-size: var(--fs-13);
}

.filter-bar__summary strong {
  color: var(--color-crimson);
  font-family: var(--font-serif);
  font-size: var(--fs-15);
}

.filter-bar__reset {
  font-size: var(--fs-13);
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

@media (max-width: 768px) {
  .filter-bar {
    padding: var(--space-3) var(--space-4);
  }

  .filter-bar__chips {
    flex-wrap: nowrap;
    width: 100%;
    overflow-x: auto;
    padding-bottom: 4px;
    scrollbar-width: none;
  }

  .filter-bar__chips::-webkit-scrollbar {
    display: none;
  }

  .filter-bar__tools {
    width: 100%;
  }

  .filter-search {
    flex: 1 1 180px;
    min-width: 0;
  }
}
</style>
