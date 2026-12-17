// 筛选、地图模式、轨迹联动与选中状态：模块级单例，全站共用同一份真相。
import { computed, ref } from 'vue'
import { useSiteData } from './useSiteData.js'
import {
  deriveTeamRoute,
  filterSitesByTask,
  filterTeamsByKeyword,
  filterTeamsByTask,
  groupBy,
} from '../utils/derive.js'

const { teams, visits, positionedSites, positionedSitesById, teamsById, sitesById, visitsByTeam } =
  useSiteData()

const selectedTaskId = ref('')
const searchQuery = ref('')
const teamViewMode = ref('grouped') // 'grouped' | 'grid'
const selectedDistrict = ref('')
const selectedSiteId = ref('')
const activeTeamId = ref('')
const routeTeamId = ref('') // 地图「队伍轨迹」模式下当前高亮的队伍
const mapMode = ref('overview') // 'overview' | 'district' | 'route'

const taskFilteredTeams = computed(() => filterTeamsByTask(teams, selectedTaskId.value))
const visibleTeams = computed(() =>
  filterTeamsByKeyword(taskFilteredTeams.value, searchQuery.value, { visitsByTeam, sitesById }),
)
const visibleSites = computed(() =>
  filterSitesByTask(positionedSites, visits, teams, selectedTaskId.value),
)
const sitesByDistrict = computed(() => groupBy(visibleSites.value, 'district'))
const districtSites = computed(() => sitesByDistrict.value.get(selectedDistrict.value) ?? [])
const districtCounts = computed(
  () => new Map([...sitesByDistrict.value].map(([name, list]) => [name, list.length])),
)
const districtVisitCounts = computed(() => {
  const counts = new Map()
  for (const [districtName, list] of sitesByDistrict.value) {
    const total = list.reduce((sum, site) => sum + (site.visitCount ?? 0), 0)
    counts.set(districtName, total)
  }
  return counts
})
const activeTeam = computed(() => teamsById.get(activeTeamId.value) ?? null)
const activeRouteTeam = computed(() => teamsById.get(routeTeamId.value) ?? null)
const activeRouteStops = computed(() =>
  deriveTeamRoute(routeTeamId.value, visits, positionedSitesById),
)

function selectTask(taskId) {
  selectedTaskId.value = taskId
  selectedSiteId.value = ''
  if (routeTeamId.value) {
    const team = teamsById.get(routeTeamId.value)
    if (taskId && team && team.taskId !== taskId) {
      routeTeamId.value = ''
      if (mapMode.value === 'route') mapMode.value = 'overview'
    }
  }
}

function setSearchQuery(value) {
  searchQuery.value = value
}

function setTeamViewMode(mode) {
  teamViewMode.value = mode
}

function selectDistrict(districtName) {
  selectedDistrict.value = districtName
  selectedSiteId.value = ''
  if (districtName) {
    routeTeamId.value = ''
    mapMode.value = 'district'
  } else if (mapMode.value === 'district') {
    mapMode.value = 'overview'
  }
}

function selectSite(siteId) {
  selectedSiteId.value = siteId
  const site = positionedSitesById.get(siteId)
  if (site && !selectedDistrict.value && mapMode.value !== 'route') {
    selectedDistrict.value = site.district
    mapMode.value = 'district'
  }
}

function setMapMode(mode) {
  mapMode.value = mode
  if (mode === 'overview') {
    selectedDistrict.value = ''
    selectedSiteId.value = ''
    routeTeamId.value = ''
  } else if (mode === 'route') {
    selectedDistrict.value = ''
    selectedSiteId.value = ''
    if (!routeTeamId.value) {
      const candidate = visibleTeams.value[0] ?? teams[0]
      if (candidate) routeTeamId.value = candidate.id
    }
  }
}

function selectRouteTeam(teamId) {
  routeTeamId.value = teamId
  selectedDistrict.value = ''
  selectedSiteId.value = ''
  mapMode.value = teamId ? 'route' : 'overview'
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
    searchQuery,
    teamViewMode,
    selectedDistrict,
    selectedSiteId,
    activeTeamId,
    routeTeamId,
    mapMode,
    visibleTeams,
    visibleSites,
    sitesByDistrict,
    districtSites,
    districtCounts,
    districtVisitCounts,
    activeTeam,
    activeRouteTeam,
    activeRouteStops,
    selectTask,
    setSearchQuery,
    setTeamViewMode,
    selectDistrict,
    selectSite,
    setMapMode,
    selectRouteTeam,
    openTeam,
    closeTeam,
  }
}
