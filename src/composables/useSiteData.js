// 全站数据入口：JSON 只在这里 import 一次，派生结果也在这里算好。
// 将来要接后端，只需把这里的 JSON import 换成接口请求，视图层不用动。
import meta from '../data/meta.json'
import tasks from '../data/tasks.json'
import teams from '../data/teams.json'
import sites from '../data/sites.json'
import partners from '../data/partners.json'
import visits from '../data/visits.json'
import map from '../data/map.generated.json'
import { buildSitePositions, deriveStats, groupBy, indexById, teamsPerTask } from '../utils/derive.js'

const sortedTasks = [...tasks].sort((a, b) => a.order - b.order)

const data = {
  meta,
  map,
  tasks: sortedTasks,
  teams,
  visits,
  stats: deriveStats({ teams, sites, partners, visits }),
  chartItems: teamsPerTask(sortedTasks, teams),
  teamsById: indexById(teams),
  sitesById: indexById(sites),
  partnersById: indexById(partners),
  tasksById: indexById(sortedTasks),
  visitsBySite: groupBy(visits, 'siteId'),
  visitsByTeam: groupBy(visits, 'teamId'),
  positionedSites: buildSitePositions(sites, map),
}

export function useSiteData() {
  return data
}
