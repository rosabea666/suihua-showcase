<script setup>
import TeamCard from './TeamCard.vue'
import { pad2 } from '../utils/format.js'

defineProps({
  task: { type: Object, required: true },
  teams: { type: Array, required: true },
})
</script>

<template>
  <article class="task" :class="`task--${task.accent}`">
    <header class="task__head">
      <span class="task__index">{{ pad2(task.order) }}</span>
      <div class="task__text">
        <h3 class="task__name">{{ task.name }}</h3>
        <p class="task__summary">{{ task.summary }}</p>
        <ul class="task__keywords">
          <li v-for="keyword in task.keywords" :key="keyword" class="tag">{{ keyword }}</li>
        </ul>
      </div>
    </header>
    <div class="team-grid">
      <TeamCard v-for="team in teams" :key="team.id" :team="team" />
    </div>
  </article>
</template>

<style scoped>
.task {
  padding-block: var(--space-6) var(--space-8);
  border-top: 1px solid var(--line);
}

.task__head {
  display: flex;
  align-items: flex-start;
  gap: var(--space-4);
}

.task__index {
  color: var(--color-gold-deep);
  font-family: var(--font-serif);
  font-size: var(--fs-32);
  font-weight: var(--fw-semibold);
  line-height: var(--lh-number);
}

.task--red .task__index {
  color: var(--color-crimson);
}

.task--ink .task__index {
  color: var(--ink);
}

.task__name {
  font-size: var(--fs-24);
}

.task__summary {
  max-width: 44em;
  margin-top: var(--space-1);
  color: var(--text-muted);
}

.task__keywords {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: var(--space-3);
}

.team-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-5);
  margin-top: var(--space-5);
}

@media (max-width: 960px) {
  .team-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 600px) {
  .task__head {
    gap: var(--space-3);
  }

  .team-grid {
    grid-template-columns: 1fr;
    gap: var(--space-4);
  }
}
</style>
