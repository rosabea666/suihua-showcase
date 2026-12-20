<script setup>
import { computed } from 'vue'
import { useFilters } from '../composables/useFilters.js'
import { useSiteData } from '../composables/useSiteData.js'

const props = defineProps({
  items: { type: Array, required: true },
})

const { stats } = useSiteData()
const { selectedTaskId, selectTask } = useFilters()

const total = computed(() => Math.max(1, props.items.reduce((sum, item) => sum + item.count, 0)))
const max = computed(() => Math.max(1, ...props.items.map((item) => item.count)))

function toggleTask(taskId) {
  selectTask(selectedTaskId.value === taskId ? '' : taskId)
}
</script>

<template>
  <div class="task-board">
    <div class="task-board__main">
      <div class="task-board__head">
        <div>
          <h3 class="task-board__title">四大衔接机制实践分队分布</h3>
          <p class="task-board__hint">点击任意机制条，联动筛选下方分队卡片与结对实践沙盘</p>
        </div>
        <button
          v-if="selectedTaskId"
          type="button"
          class="btn btn--ghost btn--small"
          @click="selectTask('')"
        >
          查看全部
        </button>
      </div>

      <!-- 100% 堆叠比例条 -->
      <div class="task-board__stack" aria-hidden="true">
        <span
          v-for="item in items"
          :key="`seg-${item.id}`"
          class="task-board__seg"
          :class="{
            'is-dim': selectedTaskId && selectedTaskId !== item.id,
            'is-selected': selectedTaskId === item.id,
          }"
          :style="{
            width: `${(item.count / total) * 100}%`,
            background: item.theme.color,
          }"
        ></span>
      </div>

      <ul class="bar-chart">
        <li
          v-for="(item, index) in items"
          :key="item.id"
          class="bar-chart__item"
          :style="{ '--bar-index': index }"
        >
          <button
            type="button"
            class="bar-chart__row"
            :class="{
              'is-active': selectedTaskId === item.id,
              'is-dim': selectedTaskId && selectedTaskId !== item.id,
            }"
            @click="toggleTask(item.id)"
          >
            <span class="bar-chart__label">
              <span class="bar-chart__dot" :style="{ background: item.theme.color }"></span>
              <span>{{ item.name }}</span>
            </span>
            <span class="bar-chart__track">
              <span
                class="bar-chart__bar"
                :style="{
                  width: `${(item.count / max) * 100}%`,
                  background: item.theme.color,
                }"
              ></span>
            </span>
            <span class="bar-chart__value">
              <strong>{{ item.count }}</strong>
              <span class="bar-chart__pct">{{ Math.round((item.count / total) * 100) }}%</span>
            </span>
          </button>
        </li>
      </ul>
    </div>

    <aside class="task-board__aside">
      <p class="task-board__aside-kicker">协同效能指标</p>
      <dl class="task-board__metrics">
        <div>
          <dt>累计实地走访</dt>
          <dd><strong>{{ stats.visitCount }}</strong><span>场次</span></dd>
        </div>
        <div>
          <dt>校地共建单位</dt>
          <dd><strong>{{ stats.partnerCount }}</strong><span>家</span></dd>
        </div>
        <div>
          <dt>平均每队成员</dt>
          <dd>
            <strong>{{ Math.round((stats.memberTotal / Math.max(1, stats.teamCount)) * 10) / 10 }}</strong>
            <span>人/队</span>
          </dd>
        </div>
      </dl>
      <p class="task-board__aside-note">
        统计指标均由 <code>src/data/*.json</code> 实时聚合计算，新增实践队伍后全站图表自动更新。
      </p>
    </aside>
  </div>
</template>

<style scoped>
.task-board {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(260px, 0.85fr);
  gap: var(--space-5);
  padding: clamp(18px, 2.4vw, 28px);
  border: 1px solid var(--line);
  border-radius: var(--radius-panel);
  background: var(--color-white);
  box-shadow: var(--shadow-sm);
}

.task-board__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.task-board__title {
  color: var(--color-navy);
  font-size: var(--fs-20);
}

.task-board__hint {
  margin-top: 2px;
  color: var(--text-muted);
  font-size: var(--fs-13);
}

.task-board__stack {
  display: flex;
  gap: 3px;
  height: 8px;
  margin-top: var(--space-4);
  overflow: hidden;
  border-radius: var(--radius-pill);
  background: var(--bg-paper-alt);
}

.task-board__seg {
  height: 100%;
  transition:
    opacity var(--dur-micro) var(--ease),
    transform var(--dur-micro) var(--ease);
}

.task-board__seg.is-dim {
  opacity: 0.25;
}

.bar-chart {
  display: grid;
  gap: 6px;
  margin-top: var(--space-4);
}

.bar-chart__row {
  display: grid;
  grid-template-columns: minmax(156px, 11.8em) 1fr minmax(72px, 5.2em);
  align-items: center;
  gap: var(--space-3);
  width: 100%;
  padding: 9px 12px;
  border: 1px solid transparent;
  border-radius: 10px;
  background: transparent;
  text-align: left;
  transition:
    background-color var(--dur-micro) var(--ease),
    border-color var(--dur-micro) var(--ease),
    opacity var(--dur-micro) var(--ease);
}

.bar-chart__row:hover {
  background: var(--bg-surface-muted);
  border-color: var(--line);
}

.bar-chart__row.is-active {
  background: var(--color-crimson-soft);
  border-color: rgba(158, 27, 36, 0.28);
}

.bar-chart__row.is-dim {
  opacity: 0.5;
}

.bar-chart__label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--text-main);
  font-size: var(--fs-15);
  font-weight: var(--fw-medium);
  white-space: nowrap;
}

.bar-chart__dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex-shrink: 0;
}

.bar-chart__track {
  height: 10px;
  overflow: hidden;
  border-radius: var(--radius-pill);
  background: var(--bg-paper-alt);
}

.bar-chart__bar {
  display: block;
  height: 100%;
  border-radius: var(--radius-pill);
  transform-origin: left center;
  transition: width 460ms var(--ease);
}

.task-board.reveal-ready .bar-chart__bar {
  transform: scaleX(0);
}

.task-board.is-revealed .bar-chart__bar {
  animation: bar-grow 760ms var(--ease) both;
  animation-delay: calc(100ms + var(--bar-index) * 70ms);
}

.bar-chart__value {
  display: inline-flex;
  align-items: baseline;
  justify-content: flex-end;
  gap: 6px;
  font-family: var(--font-serif);
  font-size: var(--fs-16);
}

.bar-chart__pct {
  color: var(--text-muted);
  font-family: var(--font-sans);
  font-size: var(--fs-12);
}

.task-board__aside {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: var(--space-5);
  border-radius: var(--radius-card);
  background: linear-gradient(155deg, #122136 0%, #1d3554 100%);
  color: var(--color-white);
}

.task-board__aside-kicker {
  color: var(--color-gold-light);
  font-size: var(--fs-12);
  font-weight: var(--fw-semibold);
  letter-spacing: 0.12em;
}

.task-board__metrics {
  display: grid;
  gap: 14px;
  margin-block: var(--space-4);
}

.task-board__metrics div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
}

.task-board__metrics div:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

.task-board__metrics dt {
  color: rgba(230, 226, 216, 0.8);
  font-size: var(--fs-13);
}

.task-board__metrics dd {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
}

.task-board__metrics strong {
  color: var(--color-gold-light);
  font-family: var(--font-serif);
  font-size: var(--fs-24);
  font-weight: var(--fw-bold);
}

.task-board__metrics span {
  color: rgba(230, 226, 216, 0.72);
  font-size: var(--fs-12);
}

.task-board__aside-note {
  color: rgba(230, 226, 216, 0.68);
  font-size: var(--fs-12);
  line-height: 1.6;
}

.task-board__aside-note code {
  padding: 1px 5px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.12);
  color: var(--color-gold-light);
  font-size: 11px;
}

@keyframes bar-grow {
  from {
    opacity: 0.4;
    transform: scaleX(0);
  }

  to {
    opacity: 1;
    transform: scaleX(1);
  }
}

@media (max-width: 900px) {
  .task-board {
    grid-template-columns: 1fr;
  }

  .task-board__metrics {
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
  }

  .task-board__metrics div {
    flex-direction: column;
    gap: 4px;
    padding-bottom: 0;
    border-bottom: 0;
    border-right: 1px solid rgba(255, 255, 255, 0.12);
    padding-right: 10px;
  }

  .task-board__metrics div:last-child {
    border-right: 0;
  }
}

@media (max-width: 560px) {
  .bar-chart__row {
    grid-template-columns: 1fr auto;
    gap: 6px 10px;
    padding: 8px 6px;
  }

  .bar-chart__track {
    grid-column: 1 / -1;
    order: 3;
  }

  .bar-chart__label {
    font-size: var(--fs-13);
  }

  .task-board__metrics {
    grid-template-columns: 1fr;
  }

  .task-board__metrics div {
    flex-direction: row;
    border-right: 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.12);
    padding: 0 0 8px;
  }

  .task-board__metrics div:last-child {
    border-bottom: 0;
    padding-bottom: 0;
  }
}
</style>
