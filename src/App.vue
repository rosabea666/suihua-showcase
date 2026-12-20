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
import EvaluationHub from './components/EvaluationHub.vue'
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
          kicker="FOUR BRIDGE MECHANISMS"
          title="四大衔接机制与协同实践分队"
          description="直击县域高中选考与未选考“双断档”与师资衔接痛点，从选考深化、全员浸润、高大联合教研、大学生助教接力四个维度系统呈现调研与试点成果。"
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

    <section :id="SECTION.evaluation" class="section section--alt">
      <EvaluationHub />
    </section>

    <section :id="SECTION.map" class="section">
      <div class="container">
        <SectionTitle
          data-reveal
          index="03"
          kicker="SUIHUA COUNTY-UNIVERSITY PRACTICE MAP"
          title="绥化“强国行”结对实践数字沙盘"
          description="立足绥化全域十县市区并衔接大庆等东北相近县中对照样本，支持全域结对飞线、区县平滑聚焦与单队足迹回放；点击点位即可查看试点校、对接单位与赋能作用。"
        />
        <div class="map-layout" data-reveal>
          <PracticeMap />
          <SitePanel />
        </div>
      </div>
    </section>

    <section :id="SECTION.vision" class="section section--alt">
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
