// 数据校验闸门：npm run check（npm run build 的前置步骤）。
// 逐条校验外键、必填、枚举、id 格式、经纬度范围、封面文件是否存在，
// 报错定位到「文件 + 第几条 + 字段」，坏数据上不了线。
import { existsSync } from 'node:fs'
import { SECTION_IDS } from '../src/config.js'
import { bboxOfRings, outerRing, pointInRing } from '../src/utils/geo.js'
import { readJson } from './lib/json.mjs'
import { DATA_DIR, GEO_FILE, PUBLIC_DIR } from './lib/paths.mjs'
import { createReport } from './lib/report.mjs'

// 下面这些枚举要和 README 里的说明保持一致，改这里就等于改规则
const ID_PATTERN = /^[a-z0-9-]+$/
const TASK_ACCENTS = ['red', 'gold', 'ink']
const SITE_TYPES = ['综合实践区', '试点高中', '讲师团基地', '社区实践点', '产业园区', '农业生产', '学校', '文化场馆', '社区', '乡村', '企业', '其他']
const PARTNER_TYPES = ['平台枢纽', '教研组织', '高校协同', '社区基层', '党政机关', '事业单位', '企业', '学校', '社会组织', '村集体', '其他']
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

const report = createReport()

function fail(file, label, field, message) {
  report.fail(`${file} ${label}${field ? ` 字段 ${field}` : ''}：${message}`)
}

function warn(message) {
  report.warn(message)
}

const loadJson = (name) => readJson(new URL(name, DATA_DIR), `src/data/${name}`)

function each(file, records, check) {
  records.forEach((record, index) => {
    const label = `第 ${index + 1} 条${record?.id ? `（id=${record.id}）` : ''}`
    check(record, label, index)
  })
}

function requireText(file, label, record, field) {
  const value = record[field]
  if (typeof value !== 'string' || value.trim() === '') {
    fail(file, label, field, '必填，且不能为空')
    return false
  }
  return true
}

function requireTextList(file, label, record, field) {
  const value = record[field]
  if (!Array.isArray(value) || value.length === 0) {
    fail(file, label, field, '必须是非空数组')
    return false
  }
  const bad = value.findIndex((item) => typeof item !== 'string' || item.trim() === '')
  if (bad >= 0) fail(file, label, field, `第 ${bad + 1} 项不是非空文字`)
  return bad < 0
}

function checkIds(file, records) {
  const seen = new Map()
  each(file, records, (record, label, index) => {
    if (typeof record.id !== 'string' || record.id === '') {
      fail(file, label, 'id', '必填，且必须是字符串')
      return
    }
    if (!ID_PATTERN.test(record.id)) {
      fail(file, label, 'id', '只能由小写字母、数字和连字符组成（会用作 DOM id 和地图 key）')
    }
    if (seen.has(record.id)) {
      fail(file, label, 'id', `与第 ${seen.get(record.id) + 1} 条重复`)
    } else {
      seen.set(record.id, index)
    }
  })
}

function checkReference(file, label, record, field, ids, targetName) {
  const value = record[field]
  if (typeof value !== 'string' || value === '') {
    fail(file, label, field, '必填')
    return
  }
  if (!ids.has(value)) fail(file, label, field, `引用了不存在的${targetName}「${value}」`)
}

function checkEnum(file, label, record, field, allowed) {
  const value = record[field]
  if (typeof value !== 'string' || value === '') {
    fail(file, label, field, '必填')
    return
  }
  if (!allowed.includes(value)) {
    fail(file, label, field, `「${value}」不在允许范围内，可选：${allowed.join('、')}`)
  }
}

const [meta, tasks, teams, sites, partners, visits, evaluation, geo] = await Promise.all([
  loadJson('meta.json'),
  loadJson('tasks.json'),
  loadJson('teams.json'),
  loadJson('sites.json'),
  loadJson('partners.json'),
  loadJson('visits.json'),
  loadJson('evaluation.json'),
  readJson(GEO_FILE, 'src/data/geo/suihua-231200.json'),
])

const districtRings = new Map(geo.features.map((feature) => [feature.properties.name, outerRing(feature)]))
const districtNames = [...districtRings.keys()]

const { lonMin, lonMax, latMin, latMax } = bboxOfRings(districtRings.values())

const taskIds = new Set(tasks.map((task) => task.id))
const teamIds = new Set(teams.map((team) => team.id))
const siteIds = new Set(sites.map((site) => site.id))
const partnerIds = new Set(partners.map((partner) => partner.id))

// ---------- meta.json ----------
if (typeof meta.siteName !== 'string' || meta.siteName.trim() === '') {
  fail('meta.json', '', 'siteName', '必填')
}
if (typeof meta.mapDisclaimer !== 'string' || meta.mapDisclaimer.trim() === '') {
  fail('meta.json', '', 'mapDisclaimer', '必填（地图数据来源声明属于合规要求）')
}
for (const field of ['nav', 'heroActions']) {
  if (!Array.isArray(meta[field]) || meta[field].length === 0) {
    fail('meta.json', '', field, '必须是非空数组')
    continue
  }
  meta[field].forEach((item, index) => {
    const label = `第 ${index + 1} 项`
    if (typeof item?.label !== 'string' || item.label.trim() === '') {
      fail('meta.json', `${field} ${label}`, 'label', '必填')
    }
    if (!SECTION_IDS.includes(item?.target)) {
      fail('meta.json', `${field} ${label}`, 'target', `「${item?.target}」不是页面上的板块，可选：${SECTION_IDS.join('、')}`)
    }
  })
}
if (!meta.icp) warn('meta.json 字段 icp 为空：ICP 备案通过后必须填写备案号，否则页脚不显示备案信息')

// ---------- tasks.json ----------
checkIds('tasks.json', tasks)
const orders = new Map()
each('tasks.json', tasks, (task, label, index) => {
  if (!Number.isInteger(task.order)) fail('tasks.json', label, 'order', '必须是整数')
  else if (orders.has(task.order)) fail('tasks.json', label, 'order', `与第 ${orders.get(task.order) + 1} 条重复`)
  else orders.set(task.order, index)

  requireText('tasks.json', label, task, 'name')
  requireText('tasks.json', label, task, 'shortName')
  requireText('tasks.json', label, task, 'summary')
  requireTextList('tasks.json', label, task, 'keywords')
  checkEnum('tasks.json', label, task, 'accent', TASK_ACCENTS)
})

// ---------- partners.json ----------
checkIds('partners.json', partners)
each('partners.json', partners, (partner, label) => {
  requireText('partners.json', label, partner, 'name')
  requireText('partners.json', label, partner, 'summary')
  checkEnum('partners.json', label, partner, 'type', PARTNER_TYPES)
  checkEnum('partners.json', label, partner, 'district', districtNames)
})

// ---------- sites.json ----------
checkIds('sites.json', sites)
each('sites.json', sites, (site, label) => {
  requireText('sites.json', label, site, 'name')
  requireText('sites.json', label, site, 'address')
  requireText('sites.json', label, site, 'summary')
  checkEnum('sites.json', label, site, 'district', districtNames)
  checkEnum('sites.json', label, site, 'type', SITE_TYPES)
  checkReference('sites.json', label, site, 'partnerId', partnerIds, '对接单位')

  const hasLon = site.lon !== undefined && site.lon !== null
  const hasLat = site.lat !== undefined && site.lat !== null
  if (hasLon !== hasLat) {
    fail('sites.json', label, 'lon/lat', '经纬度要么都填，要么都不填（都不填会落到所属区县中心）')
    return
  }
  if (!hasLon) return

  if (!Number.isFinite(site.lon) || !Number.isFinite(site.lat)) {
    fail('sites.json', label, 'lon/lat', '必须是数字')
    return
  }
  if (site.lon < lonMin || site.lon > lonMax || site.lat < latMin || site.lat > latMax) {
    fail(
      'sites.json',
      label,
      'lon/lat',
      `超出绥化市范围（东经 ${lonMin.toFixed(3)}–${lonMax.toFixed(3)}，北纬 ${latMin.toFixed(3)}–${latMax.toFixed(3)}）`,
    )
    return
  }
  const hit = [...districtRings].find(([, ring]) => pointInRing([site.lon, site.lat], ring))
  if (hit && hit[0] !== site.district) {
    fail('sites.json', label, 'lon/lat', `坐标落在「${hit[0]}」境内，与 district「${site.district}」不一致`)
  } else if (!hit) {
    warn(`sites.json ${label}：坐标没有落在任何一个区县境内，请确认是否填错`)
  }
})

// ---------- teams.json ----------
checkIds('teams.json', teams)
each('teams.json', teams, (team, label) => {
  requireText('teams.json', label, team, 'name')
  requireText('teams.json', label, team, 'college')
  requireText('teams.json', label, team, 'leader')
  requireText('teams.json', label, team, 'period')
  requireText('teams.json', label, team, 'summary')
  requireTextList('teams.json', label, team, 'achievements')
  checkReference('teams.json', label, team, 'taskId', taskIds, '任务')

  if (!Number.isInteger(team.memberCount) || team.memberCount <= 0) {
    fail('teams.json', label, 'memberCount', '必须是正整数')
  }

  if (!Array.isArray(team.partnerIds)) {
    fail('teams.json', label, 'partnerIds', '必须是数组（没有对接单位就填 []）')
  } else {
    team.partnerIds.forEach((partnerId, index) => {
      if (!partnerIds.has(partnerId)) {
        fail('teams.json', label, 'partnerIds', `第 ${index + 1} 项引用了不存在的对接单位「${partnerId}」`)
      }
    })
  }

  if (typeof team.cover !== 'string' || team.cover.trim() === '') {
    fail('teams.json', label, 'cover', '必填，填写 public/ 下的相对路径，例如 images/teams/team-01.svg')
  } else if (team.cover.startsWith('/') || team.cover.includes('..')) {
    fail('teams.json', label, 'cover', '必须是 public/ 下的相对路径，不能以 / 开头或包含 ..')
  } else if (!existsSync(new URL(team.cover, PUBLIC_DIR))) {
    fail('teams.json', label, 'cover', `找不到文件 public/${team.cover}，请把封面图放到这个路径`)
  }
})

// ---------- visits.json ----------
checkIds('visits.json', visits)
const visitedPairs = new Map()
each('visits.json', visits, (visit, label, index) => {
  checkReference('visits.json', label, visit, 'teamId', teamIds, '队伍')
  checkReference('visits.json', label, visit, 'siteId', siteIds, '点位')
  requireText('visits.json', label, visit, 'role')

  if (typeof visit.date !== 'string' || !DATE_PATTERN.test(visit.date)) {
    fail('visits.json', label, 'date', '必填，格式为 YYYY-MM-DD，例如 2025-07-03')
  }

  const pair = `${visit.teamId}→${visit.siteId}`
  if (visitedPairs.has(pair)) {
    fail('visits.json', label, 'teamId/siteId', `与第 ${visitedPairs.get(pair) + 1} 条是同一支队伍到访同一个点位，合并成一条即可`)
  } else {
    visitedPairs.set(pair, index)
  }
})

// ---------- evaluation.json ----------
if (!Array.isArray(evaluation?.dimensions) || evaluation.dimensions.length !== 4) {
  fail('evaluation.json', '', 'dimensions', '必须恰好包含 4 个评价维度（提出问题、运用理论、使用证据、提出建议）')
} else {
  each('evaluation.json', evaluation.dimensions, (dim, label) => {
    requireText('evaluation.json', `dimensions ${label}`, dim, 'name')
    requireText('evaluation.json', `dimensions ${label}`, dim, 'painPoint')
    requireText('evaluation.json', `dimensions ${label}`, dim, 'highSchoolGoal')
    requireText('evaluation.json', `dimensions ${label}`, dim, 'universityGoal')
  })
}
if (!Array.isArray(evaluation?.caseStudy?.stages) || evaluation.caseStudy.stages.length === 0) {
  fail('evaluation.json', '', 'caseStudy.stages', '必须是非空数组')
}
if (!Array.isArray(evaluation?.comparisons) || evaluation.comparisons.length === 0) {
  fail('evaluation.json', '', 'comparisons', '必须是非空数组')
} else {
  each('evaluation.json', evaluation.comparisons, (comp, label) => {
    for (const key of ['seriesA', 'seriesB']) {
      const scores = comp?.[key]?.scores
      if (!Array.isArray(scores) || scores.length !== 4 || scores.some((n) => !Number.isFinite(n) || n < 0 || n > 100)) {
        fail('evaluation.json', `comparisons ${label}`, `${key}.scores`, '必须是 4 个 0–100 之间的数字')
      }
    }
  })
}

// ---------- 只提示、不阻断的问题 ----------
for (const task of tasks) {
  if (!teams.some((team) => team.taskId === task.id)) warn(`任务「${task.name}」下还没有队伍`)
}
for (const team of teams) {
  if (!visits.some((visit) => visit.teamId === team.id)) warn(`队伍「${team.name}」还没有到访记录，地图上不会显示它的点位`)
}
for (const site of sites) {
  if (!visits.some((visit) => visit.siteId === site.id)) warn(`点位「${site.name}」还没有队伍到访`)
}

// ---------- 输出 ----------
const coveredDistricts = new Set(sites.map((site) => site.district)).size
report.finish({
  label: '数据校验',
  warningLabel: '提示',
  success:
    `✔ 数据校验通过：${tasks.length} 个任务 · ${teams.length} 支队伍 · ${sites.length} 个点位 · ` +
    `${partners.length} 家单位 · ${visits.length} 条到访记录 · 覆盖 ${coveredDistricts} 个县市区`,
})
