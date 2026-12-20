<script setup>
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useSiteData } from '../composables/useSiteData.js'

const { stats, map, meta } = useSiteData()

const coveragePct = map.districts.length
  ? Math.round((stats.districtCount / map.districts.length) * 100)
  : 100

// 数字全部由 JSON 派生，不手写
const items = [
  { key: 'teams', label: '衔接实践分队', value: stats.teamCount, unit: '支', note: '四大衔接机制协同' },
  {
    key: 'districts',
    label: '联动县市区',
    value: stats.districtCount,
    unit: '个',
    note: `绥化全域 ${coveragePct}% 覆盖`,
  },
  { key: 'sites', label: '试点校与实践点', value: stats.siteCount, unit: '个', note: '县中—社区实景落位' },
  { key: 'partners', label: '校地协同单位', value: stats.partnerCount, unit: '家', note: '含强国行实践区与讲师团' },
  {
    key: 'members',
    label: '参与师生与助教',
    value: stats.memberTotal,
    unit: '人',
    note: `前期调研 ${meta.surveyAnchor.teachers} 教师 · ${meta.surveyAnchor.students} 学生`,
  },
]

// SSR 与无动效模式下直接显示真实值；客户端平滑滚动数字增长
const displayed = reactive(items.map((item) => item.value))
const rootEl = ref(null)
let rafId = 0
let observer = null

function startCountUp() {
  if (
    typeof window === 'undefined' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return
  }
  const duration = 820
  const start = performance.now()
  items.forEach((_, idx) => {
    displayed[idx] = 0
  })

  function tick(now) {
    const t = Math.min(1, (now - start) / duration)
    const eased = 1 - Math.pow(1 - t, 3)
    items.forEach((item, idx) => {
      displayed[idx] = Math.round(item.value * eased)
    })
    if (t < 1) {
      rafId = requestAnimationFrame(tick)
    } else {
      items.forEach((item, idx) => {
        displayed[idx] = item.value
      })
    }
  }
  rafId = requestAnimationFrame(tick)
}

onMounted(() => {
  if (!rootEl.value || !('IntersectionObserver' in window)) {
    startCountUp()
    return
  }
  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        startCountUp()
        observer?.disconnect()
      }
    },
    { threshold: 0.2 },
  )
  observer.observe(rootEl.value)
})

onBeforeUnmount(() => {
  if (rafId) cancelAnimationFrame(rafId)
  observer?.disconnect()
})
</script>

<template>
  <div ref="rootEl" class="stats container">
    <div class="stats__card">
      <ul class="stats__grid">
        <li
          v-for="(item, index) in items"
          :key="item.key"
          class="stats__item"
          :class="{ 'stats__item--wide': index === items.length - 1 }"
          :style="{ '--stat-index': index }"
        >
          <div class="stats__top">
            <span class="stats__label">{{ item.label }}</span>
            <span class="stats__index">0{{ index + 1 }}</span>
          </div>
          <p class="stats__value">
            <span class="stats__num">{{ displayed[index] }}</span>
            <span class="stats__unit">{{ item.unit }}</span>
          </p>
          <p class="stats__note">{{ item.note }}</p>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.stats {
  position: relative;
  z-index: 2;
  margin-top: -48px;
  padding-bottom: var(--space-6);
}

.stats__card {
  overflow: hidden;
  border: 1px solid rgba(18, 33, 54, 0.1);
  border-top: 3px solid var(--color-gold);
  border-radius: var(--radius-panel);
  background: var(--color-white);
  box-shadow: var(--shadow-md);
}

.stats__grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
}

.stats__item {
  position: relative;
  padding: clamp(18px, 2.2vw, 26px) clamp(16px, 2vw, 24px);
  border-right: 1px solid var(--line);
  transition: background-color var(--dur-micro) var(--ease);
  animation: stat-in 560ms var(--ease) both;
  animation-delay: calc(160ms + var(--stat-index) * 60ms);
}

.stats__item:last-child {
  border-right: 0;
}

.stats__item:hover {
  background: var(--bg-surface-muted);
}

.stats__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.stats__label {
  color: var(--text-secondary);
  font-size: var(--fs-14);
  font-weight: var(--fw-semibold);
}

.stats__index {
  color: var(--color-gold);
  font-family: var(--font-serif);
  font-size: var(--fs-12);
  font-weight: var(--fw-semibold);
}

.stats__value {
  display: flex;
  align-items: baseline;
  gap: 5px;
  margin-top: 10px;
}

.stats__num {
  color: var(--color-navy);
  font-family: var(--font-serif);
  font-size: clamp(30px, 3vw, 42px);
  font-weight: var(--fw-bold);
  line-height: var(--lh-number);
  font-variant-numeric: tabular-nums;
}

.stats__item:first-child .stats__num {
  color: var(--color-crimson);
}

.stats__unit {
  color: var(--text-muted);
  font-size: var(--fs-14);
}

.stats__note {
  margin-top: 6px;
  color: var(--text-muted);
  font-size: var(--fs-12);
}

@keyframes stat-in {
  from {
    opacity: 0;
    transform: translate3d(0, 12px, 0);
  }

  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

/* 平板端：3+2 均衡六列网格，彻底避免 5 项出现孤立空白格 */
@media (max-width: 1024px) {
  .stats__grid {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }

  .stats__item {
    grid-column: span 2;
    border-bottom: 1px solid var(--line);
  }

  .stats__item:nth-child(3) {
    border-right: 0;
  }

  .stats__item:nth-child(4),
  .stats__item:nth-child(5) {
    grid-column: span 3;
    border-bottom: 0;
  }
}

/* 手机端：2+2+1（第5项横跨整行），比例匀称紧凑 */
@media (max-width: 640px) {
  .stats {
    margin-top: -32px;
  }

  .stats__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .stats__item {
    grid-column: span 1;
    padding: 16px;
    border-right: 1px solid var(--line);
    border-bottom: 1px solid var(--line);
  }

  .stats__item:nth-child(2n) {
    border-right: 0;
  }

  .stats__item:nth-child(4) {
    grid-column: span 1;
    border-bottom: 1px solid var(--line);
  }

  .stats__item--wide {
    grid-column: 1 / -1 !important;
    display: grid;
    grid-template-columns: auto 1fr;
    align-items: baseline;
    gap: 4px 16px;
    border-right: 0;
    border-bottom: 0;
    background: var(--bg-surface-muted);
  }

  .stats__item--wide .stats__top {
    grid-column: 1 / -1;
  }

  .stats__item--wide .stats__value {
    margin-top: 2px;
  }

  .stats__item--wide .stats__note {
    margin-top: 0;
    text-align: right;
  }
}
</style>
