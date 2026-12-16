<script setup>
import { useFilters } from '../composables/useFilters.js'
import { assetUrl } from '../utils/assetUrl.js'

defineProps({
  team: { type: Object, required: true },
})

const { openTeam } = useFilters()
</script>

<template>
  <article class="team-card">
    <button type="button" class="team-card__button" @click="openTeam(team.id)">
      <img
        class="team-card__cover"
        :src="assetUrl(team.cover)"
        :alt="`${team.name} 封面`"
        loading="lazy"
      />
      <span class="team-card__body">
        <span class="team-card__name">{{ team.name }}</span>
        <span class="team-card__meta">
          {{ team.college }} · {{ team.leader }} · {{ team.memberCount }} 人
        </span>
        <span class="team-card__summary">{{ team.summary }}</span>
        <span class="team-card__more">查看详情</span>
      </span>
    </button>
  </article>
</template>

<style scoped>
.team-card {
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--color-white);
  box-shadow: 0 0 0 rgba(31, 35, 40, 0);
  transition:
    transform var(--dur-panel) var(--ease),
    border-color var(--dur-micro) var(--ease),
    box-shadow var(--dur-panel) var(--ease);
}

.team-card:hover,
.team-card:focus-within {
  border-color: var(--color-gold);
  transform: translateY(-3px);
  box-shadow: 0 20px 36px -28px rgba(31, 35, 40, 0.48);
}

.team-card__button {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  background: none;
  text-align: left;
}

.team-card__button:focus-visible {
  outline-offset: -3px;
}

.team-card__cover {
  width: 100%;
  aspect-ratio: 16 / 9;
  background: var(--bg-paper-alt);
  object-fit: cover;
  transition: transform 520ms var(--ease);
}

.team-card:hover .team-card__cover {
  transform: scale(1.025);
}

.team-card__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  padding: var(--space-4);
}

.team-card__name {
  font-family: var(--font-serif);
  font-size: var(--fs-18);
  font-weight: var(--fw-semibold);
  line-height: var(--lh-title);
}

.team-card__meta {
  color: var(--text-muted);
  font-size: var(--fs-14);
}

.team-card__summary {
  display: -webkit-box;
  overflow: hidden;
  font-size: var(--fs-14);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.team-card__more {
  margin-top: auto;
  padding-top: var(--space-2);
  color: var(--color-crimson);
  font-size: var(--fs-14);
  font-weight: var(--fw-semibold);
}

.team-card__more::after {
  content: '→';
  display: inline-block;
  margin-left: 4px;
  transition: transform var(--dur-micro) var(--ease);
}

.team-card:hover .team-card__more::after {
  transform: translateX(4px);
}
</style>
