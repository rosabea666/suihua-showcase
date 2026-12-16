// 筛选与选中状态：模块级单例，Header、任务板块、地图、抽屉共用同一份。
import { computed, ref } from 'vue'
import { useSiteData } from './useSiteData.js'
import { filterSitesByTask, filterTeamsByTask, groupBy } from '../utils/derive.js'

const { teams, visits, positionedSites, teamsById } = useSiteData()

const selectedTaskId = ref('')
const selectedDistrict = ref('')
const selectedSiteId = ref('')
const activeTeamId = ref('')

const visibleTeams = computed(() => filterTeamsByTask(teams, selectedTaskId.value))
const visibleSites = computed(() =>
  filterSitesByTask(positionedSites, visits, teams, selectedTaskId.value),
)
const sitesByDistrict = computed(() => groupBy(visibleSites.value, 'district'))
// 地图和右侧面板都从这里取「当前选中的区县有哪些点位、每个区县有几个点位」，
// 避免两个组件各算一遍后口径不一致。
const districtSites = computed(() => sitesByDistrict.value.get(selectedDistrict.value) ?? [])
const districtCounts = computed(
  () => new Map([...sitesByDistrict.value].map(([name, list]) => [name, list.length])),
)
const activeTeam = computed(() => teamsById.get(activeTeamId.value) ?? null)

function selectTask(taskId) {
  selectedTaskId.value = taskId
  selectedSiteId.value = ''
}

function selectDistrict(districtName) {
  selectedDistrict.value = districtName
  selectedSiteId.value = ''
}

function selectSite(siteId) {
  selectedSiteId.value = siteId
}

function openTeam(teamId) {
  activeTeamId.value = teamId
}

function closeTeam() {
  activeTeamId.value = ''
}

export function useFilters() {
  return {
    selectedTaskId,
    selectedDistrict,
    selectedSiteId,
    activeTeamId,
    visibleTeams,
    visibleSites,
    sitesByDistrict,
    districtSites,
    districtCounts,
    activeTeam,
    selectTask,
    selectDistrict,
    selectSite,
    openTeam,
    closeTeam,
  }
}
