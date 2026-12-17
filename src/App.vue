<script setup>
import { computed } from 'vue'
import SiteHeader from './components/SiteHeader.vue'
import HeroSection from './components/HeroSection.vue'
import StatsOverview from './components/StatsOverview.vue'
import BarChart from './components/BarChart.vue'
import SectionTitle from './components/SectionTitle.vue'
import TeamFilterBar from './components/TeamFilterBar.vue'
import TaskSection from './components/TaskSection.vue'
import TeamCard from './components/TeamCard.vue'
import PracticeMap from './components/PracticeMap.vue'
import SitePanel from './components/SitePanel.vue'
import VisionSection from './components/VisionSection.vue'
import SiteFooter from './components/SiteFooter.vue'
import TeamDrawer from './components/TeamDrawer.vue'
import { useSiteData } from './composables/useSiteData.js'
import { useFilters } from './composables/useFilters.js'
import { useScrollReveal } from './composables/useScrollReveal.js'
import { groupBy } from './utils/derive.js'
import { SECTION } from './config.js'

const { tasks, chartItems } = useSiteData()
const { selectedTaskId, searchQuery, teamViewMode, visibleTeams, selectTask, setSearchQuery } =
  useFilters()
useScrollReveal()

const visibleTasks = computed(() =>
  selectedTaskId.value ? tasks.filter((task) => task.id === selectedTaskId.value) : tasks,
)
const teamsByTask = computed(() => groupBy(visibleTeams.value, 'taskId'))
</script>

<template>
  <SiteHeader />
  <main>
    <section :id="SECTION.overview" class="section section--hero">
      <HeroSection />
      <StatsOverview />
    </section>

    <section :id="SECTION.tasks" class="section">
      <div class="container">
        <SectionTitle
          data-reveal
          index="01"
          kicker="FOUR CORE MISSIONS"
          title="四个主要任务与队伍成果"
          description="围绕产业振兴、教育帮扶、文化传承、基层治理四大方向，集中展示各实践队伍的调研产出、服务实效与点位足迹。"
        />
        <BarChart data-reveal :items="chartItems" />
        <TeamFilterBar data-reveal />

        <Transition name="task-swap" mode="out-in">
          <div v-if="visibleTeams.length === 0" key="empty" class="empty-state">
            <p class="empty-state__title">未找到匹配的实践队伍</p>
            <p class="empty-state__desc">请尝试更换关键词，或重置筛选查看全部队伍成果。</p>
            <button
              type="button"
              class="btn btn--primary btn--small"
              @click="selectTask(''); setSearchQuery('')"
            >
              重置筛选条件
            </button>
          </div>

          <div
            v-else-if="teamViewMode === 'grid'"
            :key="`grid-${selectedTaskId || 'all'}-${searchQuery}`"
            class="compact-grid"
          >
            <TeamCard v-for="team in visibleTeams" :key="team.id" :team="team" />
          </div>

          <div
            v-else
            :key="`grouped-${selectedTaskId || 'all'}`"
            class="task-list"
          >
            <TaskSection
              v-for="task in visibleTasks"
              :key="task.id"
              :task="task"
              :teams="teamsByTask.get(task.id) ?? []"
            />
          </div>
        </Transition>
      </div>
    </section>

    <section :id="SECTION.map" class="section section--alt">
      <div class="container">
        <SectionTitle
          data-reveal
          index="02"
          kicker="SUIHUA DIGITAL PRACTICE MAP"
          title="绥化全域实践数字沙盘"
          description="支持全域赋能飞线、区县平滑聚焦与单队实践足迹回放；点击区县或点位即可查看对接单位、到访队伍与赋能作用。"
        />
        <div class="map-layout" data-reveal>
          <PracticeMap />
          <SitePanel />
        </div>
      </div>
    </section>

    <section :id="SECTION.vision" class="section">
      <VisionSection />
    </section>
  </main>
  <SiteFooter />
  <TeamDrawer />
</template>

<style scoped>
.map-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.38fr) minmax(350px, 0.92fr);
  align-items: start;
  gap: var(--space-5);
}

.compact-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-5);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: var(--space-12) var(--space-6);
  border: 1px dashed var(--line-strong);
  border-radius: var(--radius-panel);
  background: var(--color-white);
  text-align: center;
}

.empty-state__title {
  color: var(--color-navy);
  font-family: var(--font-serif);
  font-size: var(--fs-20);
  font-weight: var(--fw-semibold);
}

.empty-state__desc {
  color: var(--text-muted);
  font-size: var(--fs-14);
}

.task-swap-enter-active {
  transition:
    opacity 280ms var(--ease),
    transform 320ms var(--ease);
}

.task-swap-leave-active {
  transition:
    opacity 150ms ease,
    transform 150ms ease;
}

.task-swap-enter-from {
  opacity: 0;
  transform: translate3d(0, 10px, 0);
}

.task-swap-leave-to {
  opacity: 0;
  transform: translate3d(0, -6px, 0);
}

@media (max-width: 1080px) {
  .map-layout {
    grid-template-columns: 1fr;
  }

  .compact-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .compact-grid {
    grid-template-columns: 1fr;
    gap: var(--space-4);
  }
}
</style>
