<script setup>
import { useSiteData } from '../composables/useSiteData.js'

const { stats } = useSiteData()

// 数字全部由 JSON 派生，不手写
const items = [
  { label: '实践队伍', value: stats.teamCount, unit: '支' },
  { label: '覆盖县市区', value: stats.districtCount, unit: '个' },
  { label: '实践点位', value: stats.siteCount, unit: '个' },
  { label: '对接单位', value: stats.partnerCount, unit: '家' },
  { label: '参与队员', value: stats.memberTotal, unit: '人' },
]
</script>

<template>
  <div class="stats container reveal">
    <ul class="stats__grid">
      <li v-for="item in items" :key="item.label" class="stats__item">
        <p class="stats__value">
          {{ item.value }}<span class="stats__unit">{{ item.unit }}</span>
        </p>
        <p class="stats__label">{{ item.label }}</p>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.stats {
  padding-bottom: var(--section-y);
}

.stats__grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: var(--space-6);
  padding-block: var(--space-8);
  border-block: 1px solid var(--line);
}

.stats__value {
  font-family: var(--font-serif);
  font-size: var(--fs-40);
  font-weight: var(--fw-semibold);
  line-height: var(--lh-number);
}

.stats__unit {
  margin-left: var(--space-1);
  color: var(--text-muted);
  font-family: var(--font-sans);
  font-size: var(--fs-14);
  font-weight: var(--fw-regular);
}

.stats__label {
  margin-top: var(--space-2);
  color: var(--text-muted);
  font-size: var(--fs-14);
}

@media (max-width: 768px) {
  .stats__grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .stats__value {
    font-size: var(--fs-32);
  }
}
</style>
