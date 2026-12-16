<script setup>
import { useSiteData } from '../composables/useSiteData.js'
import { useSectionScroll } from '../composables/useSectionScroll.js'

const { meta } = useSiteData()
const { scrollTo } = useSectionScroll()
</script>

<template>
  <div class="hero">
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
  padding-block: clamp(44px, 5vw, 64px) var(--space-8);
}

.hero__eyebrow,
.hero__title,
.hero__lead,
.hero__actions {
  animation: hero-in var(--dur-enter) var(--ease) both;
}

.hero__eyebrow {
  animation-delay: 40ms;
}

.hero__title {
  animation-delay: 100ms;
}

.hero__lead {
  animation-delay: 180ms;
}

.hero__actions {
  animation-delay: 260ms;
}

.hero__eyebrow {
  color: var(--color-gold-deep);
  font-size: var(--fs-14);
  letter-spacing: 0.2em;
}

.hero__title {
  margin-top: var(--space-2);
  font-size: var(--fs-56);
}

.hero__lead {
  max-width: 42em;
  margin-top: var(--space-4);
  color: var(--text-muted);
  font-size: var(--fs-18);
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-top: var(--space-6);
}

@keyframes hero-in {
  from {
    opacity: 0;
    transform: translate3d(0, 12px, 0);
  }

  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

@media (max-width: 768px) {
  .hero {
    padding-block: var(--space-10) var(--space-6);
  }

  .hero__title {
    font-size: var(--fs-32);
  }

  .hero__lead {
    font-size: var(--fs-16);
  }

  .hero__actions {
    margin-top: var(--space-5);
  }
}
</style>
