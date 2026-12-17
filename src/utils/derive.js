// 纯函数：统计、筛选、点位坐标与队伍轨迹都从这里派生。组件只负责显示，不做计算。
import { createProjector, ringOffsets, round1 } from './geo.js'

export const TASK_PALETTE = [
  { color: '#a41d29', soft: '#fceff0', label: 'task-1' },
  { color: '#b88324', soft: '#fbf4e4', label: 'task-2' },
  { color: '#1b606e', soft: '#ebf5f7', label: 'task-3' },
  { color: '#224a78', soft: '#edf3fa', label: 'task-4' },
]

export function getTaskTheme(taskOrOrder) {
  const order = typeof taskOrOrder === 'number' ? taskOrOrder : (taskOrOrder?.order ?? 1)
  return TASK_PALETTE[(Math.max(1, order) - 1) % TASK_PALETTE.length]
}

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
    order: task.order,
    name: task.name,
    shortName: task.shortName,
    accent: task.accent,
    theme: getTaskTheme(task),
    count: teams.filter((team) => team.taskId === task.id).length,
  }))
}

export function filterTeamsByTask(teams, taskId) {
  return taskId ? teams.filter((team) => team.taskId === taskId) : teams
}

// 关键词检索：匹配队名、学院、队长、简介、成果或到访区县
export function filterTeamsByKeyword(teams, keyword, { visitsByTeam, sitesById } = {}) {
  const q = (keyword ?? '').trim().toLowerCase()
  if (!q) return teams
  return teams.filter((team) => {
    const haystack = [
      team.name,
      team.college,
      team.leader,
      team.summary,
      ...(team.achievements ?? []),
    ]
    if (visitsByTeam && sitesById) {
      for (const visit of visitsByTeam.get(team.id) ?? []) {
        const site = sitesById.get(visit.siteId)
        if (site) haystack.push(site.name, site.district, site.type)
        haystack.push(visit.role)
      }
    }
    return haystack.some((text) => String(text ?? '').toLowerCase().includes(q))
  })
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

// 派生某支队伍按时间排序的实践轨迹（用于数字地图的轨迹模式）
export function deriveTeamRoute(teamId, visits, positionedSitesById) {
  if (!teamId) return []
  return visits
    .filter((visit) => visit.teamId === teamId)
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
    .map((visit, index) => {
      const site = positionedSitesById.get(visit.siteId)
      if (!site) return null
      return {
        ...visit,
        step: index + 1,
        site,
      }
    })
    .filter(Boolean)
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
