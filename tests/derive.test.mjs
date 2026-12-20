import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import {
  buildSitePositions,
  deriveStats,
  deriveTeamRoute,
  filterSitesByTask,
  filterTeamsByKeyword,
  filterTeamsByTask,
  groupBy,
  indexById,
  teamsPerTask,
} from '../src/utils/derive.js'

const dataDir = new URL('../src/data/', import.meta.url)
const load = async (name) => JSON.parse(await readFile(new URL(name, dataDir), 'utf8'))
const [tasks, teams, sites, partners, visits, map] = await Promise.all([
  load('tasks.json'),
  load('teams.json'),
  load('sites.json'),
  load('partners.json'),
  load('visits.json'),
  load('map.generated.json'),
])

test('统计数字全部由数据派生', () => {
  const stats = deriveStats({ teams, sites, partners, visits })

  assert.equal(stats.teamCount, teams.length)
  assert.equal(stats.siteCount, sites.length)
  assert.equal(stats.partnerCount, partners.length)
  assert.equal(stats.visitCount, visits.length)
  assert.equal(stats.memberTotal, teams.reduce((sum, team) => sum + team.memberCount, 0))
  assert.equal(stats.districtCount, new Set(sites.map((site) => site.district)).size)
})

test('按任务统计队伍数', () => {
  const items = teamsPerTask(tasks, teams)

  assert.equal(items.length, tasks.length)
  for (const item of items) {
    assert.equal(item.count, teams.filter((team) => team.taskId === item.id).length)
  }
})

test('任务筛选同时作用于队伍和点位', () => {
  const taskId = tasks[0].id
  const filteredTeams = filterTeamsByTask(teams, taskId)
  const filteredSites = filterSitesByTask(sites, visits, teams, taskId)

  assert.ok(filteredTeams.length > 0)
  assert.ok(filteredTeams.every((team) => team.taskId === taskId))

  const visited = new Set(
    visits
      .filter((visit) => filteredTeams.some((team) => team.id === visit.teamId))
      .map((visit) => visit.siteId),
  )
  assert.deepEqual(filteredSites.map((site) => site.id).sort(), [...visited].sort())

  // 不筛选时原样返回
  assert.equal(filterTeamsByTask(teams, '').length, teams.length)
  assert.equal(filterSitesByTask(sites, visits, teams, '').length, sites.length)
})

test('分组：按 key 归拢', () => {
  const groups = groupBy(visits, 'siteId')

  assert.equal(groups.size, new Set(visits.map((visit) => visit.siteId)).size)
  assert.equal([...groups.values()].flat().length, visits.length)
})

test('所有点位都落在 viewBox 内', () => {
  const positioned = buildSitePositions(sites, map)

  assert.equal(positioned.length, sites.length)
  for (const site of positioned) {
    assert.ok(site.x >= 0 && site.x <= map.width, `${site.id} x=${site.x}`)
    assert.ok(site.y >= 0 && site.y <= map.height, `${site.id} y=${site.y}`)
  }
})

test('缺省经纬度的点位落到所属区县中心', () => {
  const fallbackSites = sites.filter((site) => site.lon === undefined)
  assert.ok(fallbackSites.length > 0, '示例数据里应当有缺省坐标的点位')

  for (const site of buildSitePositions(fallbackSites, map)) {
    const district = map.districts.find((item) => item.name === site.district)
    assert.ok(Math.hypot(site.x - district.centerX, site.y - district.centerY) < 1e-6, site.id)
  }
})

test('同区县多个缺省点位环形排开，与输入顺序无关', () => {
  const district = map.districts[0]
  const fake = [1, 2, 3].map((n) => ({ id: `site-z${n}`, district: district.name }))
  const byId = (list) => [...list].sort((a, b) => (a.id < b.id ? -1 : 1))

  const forward = buildSitePositions(fake, map)
  const backward = buildSitePositions([...fake].reverse(), map)

  assert.deepEqual(byId(forward), byId(backward))
  assert.equal(new Set(forward.map((site) => `${site.x},${site.y}`)).size, 3)
})

test('关键词检索匹配队名、区县与到访作用', () => {
  const visitsByTeam = groupBy(visits, 'teamId')
  const sitesById = indexById(sites)
  const hitByName = filterTeamsByKeyword(teams, '选考理论落地', { visitsByTeam, sitesById })
  assert.equal(hitByName.length, 1)
  assert.equal(hitByName[0].id, 'team-02')

  const hitByDistrict = filterTeamsByKeyword(teams, '北林区', { visitsByTeam, sitesById })
  assert.ok(hitByDistrict.length > 0)
  assert.equal(filterTeamsByKeyword(teams, '', { visitsByTeam, sitesById }).length, teams.length)
})

test('队伍轨迹按日期排序并附带投影坐标', () => {
  const positionedById = indexById(buildSitePositions(sites, map))
  const route = deriveTeamRoute('team-01', visits, positionedById)
  assert.ok(route.length >= 2)
  assert.equal(route[0].step, 1)
  assert.ok(route[0].date <= route[1].date)
  assert.ok(Number.isFinite(route[0].site.x) && Number.isFinite(route[0].site.y))
})
