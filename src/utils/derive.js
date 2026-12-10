// 纯函数：统计、筛选、点位坐标都从这里派生。组件只负责显示，不做计算。
import { createProjector, ringOffsets, round1 } from './geo.js'

export function indexById(list) {
  return new Map(list.map((item) => [item.id, item]))
}

export function groupBy(list, key) {
  const groups = new Map()
  for (const item of list) {
    const value = item[key]
    if (!groups.has(value)) groups.set(value, [])
    groups.get(value).push(item)
  }
  return groups
}

// 全站数字一律从 JSON 派生，不手写
export function deriveStats({ teams, sites, partners, visits }) {
  return {
    teamCount: teams.length,
    siteCount: sites.length,
    partnerCount: partners.length,
    visitCount: visits.length,
    memberTotal: teams.reduce((sum, team) => sum + team.memberCount, 0),
    districtCount: new Set(sites.map((site) => site.district)).size,
  }
}

export function teamsPerTask(tasks, teams) {
  return tasks.map((task) => ({
    id: task.id,
    name: task.name,
    shortName: task.shortName,
    accent: task.accent,
    count: teams.filter((team) => team.taskId === task.id).length,
  }))
}

export function filterTeamsByTask(teams, taskId) {
  return taskId ? teams.filter((team) => team.taskId === taskId) : teams
}

// 任务筛选同样作用到地图：只保留"该任务的队伍去过"的点位
export function filterSitesByTask(sites, visits, teams, taskId) {
  if (!taskId) return sites
  const teamIds = new Set(teams.filter((team) => team.taskId === taskId).map((team) => team.id))
  const siteIds = new Set(
    visits.filter((visit) => teamIds.has(visit.teamId)).map((visit) => visit.siteId),
  )
  return sites.filter((site) => siteIds.has(site.id))
}

// 有经纬度的直接投影；没有的落到所属区县中心，同区县多个则环形排开
export function buildSitePositions(sites, map) {
  const projector = createProjector(map.bbox, { width: map.width, pad: map.pad })
  const districts = new Map(map.districts.map((district) => [district.name, district]))
  const positioned = new Map()
  const fallbacks = new Map()

  for (const site of sites) {
    if (Number.isFinite(site.lon) && Number.isFinite(site.lat)) {
      const { x, y } = projector.project(site.lon, site.lat)
      positioned.set(site.id, { x: round1(x), y: round1(y) })
    } else {
      if (!fallbacks.has(site.district)) fallbacks.set(site.district, [])
      fallbacks.get(site.district).push(site)
    }
  }

  for (const [districtName, list] of fallbacks) {
    const district = districts.get(districtName)
    if (!district) continue
    const sorted = [...list].sort((a, b) => (a.id < b.id ? -1 : 1))
    const offsets = ringOffsets(sorted.length)
    sorted.forEach((site, index) => {
      positioned.set(site.id, {
        x: round1(district.centerX + offsets[index].dx),
        y: round1(district.centerY + offsets[index].dy),
      })
    })
  }

  return sites
    .filter((site) => positioned.has(site.id))
    .map((site) => ({ ...site, ...positioned.get(site.id) }))
}
