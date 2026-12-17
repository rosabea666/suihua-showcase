<script setup>
import TeamCard from './TeamCard.vue'
import { pad2 } from '../utils/format.js'

defineProps({
  task: { type: Object, required: true },
  teams: { type: Array, required: true },
})
</script>

<template>
  <article class="task" :style="{ '--task-accent': task.theme.color, '--task-soft': task.theme.soft }">
    <header class="task__head">
      <div class="task__index-box">
        <span class="task__index">{{ pad2(task.order) }}</span>
        <span class="task__short">{{ task.shortName }}</span>
      </div>
      <div class="task__text">
        <div class="task__title-row">
          <h3 class="task__name">{{ task.name }}</h3>
          <span class="task__badge">{{ teams.length }} 支实践队伍</span>
        </div>
        <p class="task__summary">{{ task.summary }}</p>
        <ul class="task__keywords">
          <li v-for="keyword in task.keywords" :key="keyword" class="task__keyword">{{ keyword }}</li>
        </ul>
      </div>
    </header>
    <div v-if="teams.length > 0" class="team-grid">
      <TeamCard
        v-for="(team, idx) in teams"
        :key="team.id"
        :team="team"
        :style="{ '--card-delay': `${idx * 50}ms` }"
      />
    </div>
    <p v-else class="task__empty">当前检索条件下，该任务暂无匹配的实践队伍。</p>
  </article>
</template>

<style scoped>
.task {
  padding-block: var(--space-8);
  border-top: 1px solid var(--line);
}

.task:first-child {
  padding-top: var(--space-4);
  border-top: 0;
}

.task__head {
  display: flex;
  align-items: flex-start;
  gap: var(--space-4);
}

.task__index-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 60px;
  height: 60px;
  border: 1px solid color-mix(in srgb, var(--task-accent) 26%, transparent);
  border-radius: 14px;
  background: var(--task-soft);
  color: var(--task-accent);
}

.task__index {
  font-family: var(--font-serif);
  font-size: 24px;
  font-weight: var(--fw-bold);
  line-height: 1;
}

.task__short {
  margin-top: 3px;
  font-size: 11px;
  font-weight: var(--fw-semibold);
}

.task__text {
  flex: 1;
  min-width: 0;
}

.task__title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.task__name {
  color: var(--color-navy);
  font-size: var(--fs-24);
}

.task__badge {
  padding: 2px 10px;
  border-radius: var(--radius-pill);
  background: var(--task-soft);
  color: var(--task-accent);
  font-size: var(--fs-12);
  font-weight: var(--fw-semibold);
}

.task__summary {
  max-width: 48em;
  margin-top: 6px;
  color: var(--text-muted);
  font-size: var(--fs-14);
}

.task__keywords {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: var(--space-3);
}

.task__keyword {
  padding: 2px 10px;
  border: 1px solid var(--line);
  border-radius: var(--radius-tag);
  background: var(--color-white);
  color: var(--text-secondary);
  font-size: var(--fs-12);
}

.team-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-5);
  margin-top: var(--space-5);
}

.task__empty {
  margin-top: var(--space-4);
  padding: var(--space-4);
  border: 1px dashed var(--line-strong);
  border-radius: var(--radius-card);
  color: var(--text-muted);
  font-size: var(--fs-14);
}

@media (max-width: 1024px) {
  .team-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .task {
    padding-block: var(--space-6);
  }

  .task__head {
    gap: var(--space-3);
  }

  .task__index-box {
    width: 48px;
    height: 48px;
    border-radius: 12px;
  }

  .task__index {
    font-size: 20px;
  }

  .team-grid {
    grid-template-columns: 1fr;
    gap: var(--space-4);
  }
}
</style>
