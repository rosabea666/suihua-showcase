// 全站数据入口：JSON 只在这里 import 一次，派生结果也在这里算好。
// 将来要接后端，只需把这里的 JSON import 换成接口请求，视图层不用动。
import meta from '../data/meta.json'
import tasks from '../data/tasks.json'
import teams from '../data/teams.json'
import sites from '../data/sites.json'
import partners from '../data/partners.json'
import visits from '../data/visits.json'
import evaluation from '../data/evaluation.json'
import map from '../data/map.generated.json'
import {
  buildSitePositions,
  deriveStats,
  getTaskTheme,
  groupBy,
  indexById,
  teamsPerTask,
} from '../utils/derive.js'

const sortedTasks = [...tasks]
  .sort((a, b) => a.order - b.order)
  .map((task) => ({ ...task, theme: getTaskTheme(task) }))

const teamsById = indexById(teams)
const tasksById = indexById(sortedTasks)
const visitsBySite = groupBy(visits, 'siteId')
const visitsByTeam = groupBy(visits, 'teamId')

// 给每个点位附加主任务色与到访次数，地图无需重复计算
const positionedSites = buildSitePositions(sites, map).map((site) => {
  const siteVisits = visitsBySite.get(site.id) ?? []
  const firstTeam = siteVisits[0] ? teamsById.get(siteVisits[0].teamId) : null
  const primaryTask = firstTeam ? tasksById.get(firstTeam.taskId) : sortedTasks[0]
  return {
    ...site,
    visitCount: siteVisits.length,
    primaryTaskId: primaryTask?.id ?? '',
    primaryColor: primaryTask?.theme?.color ?? '#a41d29',
  }
})

const data = {
  meta,
  map,
  tasks: sortedTasks,
  teams,
  sites,
  partners,
  visits,
  evaluation,
  stats: deriveStats({ teams, sites, partners, visits }),
  chartItems: teamsPerTask(sortedTasks, teams),
  teamsById,
  sitesById: indexById(sites),
  positionedSitesById: indexById(positionedSites),
  partnersById: indexById(partners),
  tasksById,
  visitsBySite,
  visitsByTeam,
  positionedSites,
}

export function useSiteData() {
  return data
}
