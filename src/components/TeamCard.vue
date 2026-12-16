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
  transition: border-color var(--dur-micro) var(--ease);
}

.team-card:hover {
  border-color: var(--color-gold);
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

.team-card__cover {
  width: 100%;
  aspect-ratio: 16 / 10;
  background: var(--bg-paper-alt);
  object-fit: cover;
}

.team-card__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-5);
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
</style>
