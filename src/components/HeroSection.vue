<script setup>
import { useSiteData } from '../composables/useSiteData.js'
import { useSectionScroll } from '../composables/useSectionScroll.js'

const { meta } = useSiteData()
const { scrollTo } = useSectionScroll()
</script>

<template>
  <div class="hero reveal">
    <div class="container">
      <p class="hero__eyebrow">{{ meta.siteSubtitle }}</p>
      <h1 class="hero__title">{{ meta.siteName }}</h1>
      <p class="hero__lead">{{ meta.heroLead }}</p>
      <div class="hero__actions">
        <button
          v-for="action in meta.heroActions"
          :key="action.target"
          type="button"
          class="btn"
          :class="action.primary ? 'btn--primary' : 'btn--ghost'"
          @click="scrollTo(action.target)"
        >
          {{ action.label }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hero {
  padding-block: var(--section-y) var(--space-12);
}

.hero__eyebrow {
  color: var(--color-gold-deep);
  font-size: var(--fs-14);
  letter-spacing: 0.2em;
}

.hero__title {
  margin-top: var(--space-3);
  font-size: var(--fs-56);
}

.hero__lead {
  max-width: 42em;
  margin-top: var(--space-5);
  color: var(--text-muted);
  font-size: var(--fs-18);
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin-top: var(--space-8);
}

@media (max-width: 768px) {
  .hero {
    padding-block: var(--space-10) var(--space-8);
  }

  .hero__title {
    font-size: var(--fs-32);
  }

  .hero__lead {
    font-size: var(--fs-16);
  }
}
</style>
