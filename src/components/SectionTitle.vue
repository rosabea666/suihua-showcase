<script setup>
defineProps({
  index: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
})
</script>

<template>
  <header class="section-title">
    <p class="section-title__index">{{ index }}</p>
    <h2 class="section-title__title">{{ title }}</h2>
    <p v-if="description" class="section-title__desc">{{ description }}</p>
  </header>
</template>

<style scoped>
.section-title {
  margin-bottom: var(--space-10);
}

.section-title__index {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  color: var(--color-gold-deep);
  font-family: var(--font-serif);
  font-size: var(--fs-20);
}

.section-title__index::before {
  content: '';
  width: 32px;
  height: 2px;
  background: var(--color-gold);
}

.section-title__title {
  margin-top: var(--space-2);
  font-size: var(--fs-40);
}

.section-title__desc {
  max-width: 44em;
  margin-top: var(--space-4);
  color: var(--text-muted);
}

@media (max-width: 768px) {
  .section-title {
    margin-bottom: var(--space-8);
  }

  .section-title__title {
    font-size: var(--fs-32);
  }
}
</style>
