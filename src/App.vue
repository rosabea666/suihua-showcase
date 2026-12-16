<script setup>
import { computed } from 'vue'
import SiteHeader from './components/SiteHeader.vue'
import HeroSection from './components/HeroSection.vue'
import StatsOverview from './components/StatsOverview.vue'
import BarChart from './components/BarChart.vue'
import SectionTitle from './components/SectionTitle.vue'
import TeamFilterBar from './components/TeamFilterBar.vue'
import TaskSection from './components/TaskSection.vue'
import PracticeMap from './components/PracticeMap.vue'
import SitePanel from './components/SitePanel.vue'
import SiteFooter from './components/SiteFooter.vue'
import TeamDrawer from './components/TeamDrawer.vue'
import { useSiteData } from './composables/useSiteData.js'
import { useFilters } from './composables/useFilters.js'
import { groupBy } from './utils/derive.js'
import { SECTION } from './config.js'

const { tasks, chartItems } = useSiteData()
const { selectedTaskId, visibleTeams } = useFilters()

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
          index="01"
          title="四个主要任务"
          description="按任务看队伍做了什么；点队伍卡片可以看成果和到访的点位。"
        />
        <BarChart :items="chartItems" />
        <TeamFilterBar />
        <TaskSection
          v-for="task in visibleTasks"
          :key="task.id"
          :task="task"
          :teams="teamsByTask.get(task.id) ?? []"
        />
      </div>
    </section>

    <section :id="SECTION.map" class="section section--alt">
      <div class="container">
        <SectionTitle
          index="02"
          title="实践地图"
          description="点区县看点位，点点位看到访队伍和各自发挥的作用。"
        />
        <div class="map-layout">
          <PracticeMap />
          <SitePanel />
        </div>
      </div>
    </section>
  </main>
  <SiteFooter />
  <TeamDrawer />
</template>

<style scoped>
.map-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
  align-items: start;
  gap: var(--space-6);
}

@media (max-width: 960px) {
  .map-layout {
    grid-template-columns: 1fr;
  }
}
</style>
