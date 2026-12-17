<script setup>
defineProps({
  index: { type: String, required: true },
  kicker: { type: String, default: '' },
  title: { type: String, required: true },
  description: { type: String, default: '' },
})
</script>

<template>
  <header class="section-title">
    <div class="section-title__eyebrow">
      <span class="section-title__index">{{ index }}</span>
      <span class="section-title__line" aria-hidden="true"></span>
      <span v-if="kicker" class="section-title__kicker">{{ kicker }}</span>
    </div>
    <h2 class="section-title__title">{{ title }}</h2>
    <p v-if="description" class="section-title__desc">{{ description }}</p>
  </header>
</template>

<style scoped>
.section-title {
  margin-bottom: clamp(24px, 3vw, 36px);
}

.section-title__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.section-title__index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 34px;
  height: 24px;
  padding-inline: 8px;
  border-radius: var(--radius-pill);
  background: var(--color-crimson);
  color: var(--color-white);
  font-family: var(--font-serif);
  font-size: var(--fs-13);
  font-weight: var(--fw-semibold);
}

.section-title__line {
  width: 28px;
  height: 2px;
  background: var(--color-gold);
}

.section-title__kicker {
  color: var(--color-gold-deep);
  font-size: var(--fs-12);
  font-weight: var(--fw-semibold);
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.section-title__title {
  margin-top: var(--space-2);
  color: var(--color-navy);
  font-size: var(--fs-40);
  font-weight: var(--fw-bold);
}

.section-title__desc {
  max-width: 48em;
  margin-top: var(--space-2);
  color: var(--text-muted);
  font-size: var(--fs-15);
}
</style>
