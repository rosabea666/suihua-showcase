// 把 GeoJSON 投影成 SVG 路径，生成 src/data/map.generated.json。
// 运行期不再做任何坐标计算，PracticeMap.vue 只负责渲染。
//
// 用法：npm run map
import { readFile, writeFile } from 'node:fs/promises'
import { MAP_PAD, MAP_WIDTH } from '../src/config.js'
import { buildSitePositions } from '../src/utils/derive.js'
import { bboxOfRings, createProjector, getRings, pointInRing, round1 } from '../src/utils/geo.js'
import { DATA_DIR, GEO_FILE } from './lib/paths.mjs'

const OUT = new URL('map.generated.json', DATA_DIR)
const SITES_FILE = new URL('sites.json', DATA_DIR)

const SIMPLIFY_EPSILON = 0.5 // 像素：相邻点距离小于它就直接丢弃
const LABEL_FONT_SIZE = 24
const LABEL_PAD_X = 8
const LABEL_ABOVE = 34
const LABEL_BELOW = 32
const SITE_CLEARANCE = 18
const LABEL_GAP = 10

let raw
try {
  raw = JSON.parse(await readFile(GEO_FILE, 'utf8'))
} catch (error) {
  console.error(`读取底图失败：${GEO_FILE.pathname}\n${error.message}`)
  console.error('请先下载：curl -o src/data/geo/suihua-231200.json https://geo.datav.aliyun.com/areas_v3/bound/231200_full.json')
  process.exit(1)
}

const features = raw.features ?? []
if (features.length === 0) {
  console.error('底图里没有任何 feature，请重新下载底图文件')
  process.exit(1)
}

function simplifyRing(ring, epsilon) {
  const kept = [ring[0]]
  for (let i = 1; i < ring.length; i += 1) {
    const [x, y] = ring[i]
    const [px, py] = kept[kept.length - 1]
    if (Math.hypot(x - px, y - py) >= epsilon) kept.push(ring[i])
  }
  return kept.length >= 4 ? kept : ring
}

function ringToPath(ring) {
  return `M${ring.map(([x, y]) => `${round1(x)} ${round1(y)}`).join('L')}Z`
}

function ringCentroid(ring) {
  let twiceArea = 0
  let cx = 0
  let cy = 0
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x0, y0] = ring[j]
    const [x1, y1] = ring[i]
    const cross = x0 * y1 - x1 * y0
    twiceArea += cross
    cx += (x0 + x1) * cross
    cy += (y0 + y1) * cross
  }
  if (Math.abs(twiceArea) < 1e-9) {
    const sum = ring.reduce((acc, [x, y]) => [acc[0] + x, acc[1] + y], [0, 0])
    return { area: 0, x: sum[0] / ring.length, y: sum[1] / ring.length }
  }
  return { area: Math.abs(twiceArea) / 2, x: cx / (3 * twiceArea), y: cy / (3 * twiceArea) }
}

const bbox = bboxOfRings(features.flatMap(getRings))
const projector = createProjector(bbox, { width: MAP_WIDTH, pad: MAP_PAD })
const sites = JSON.parse(await readFile(SITES_FILE, 'utf8'))
const districtRings = new Map()

let rawPoints = 0
let keptPoints = 0

const districts = features.map((feature) => {
  const { name, adcode, center } = feature.properties
  const rings = getRings(feature).map((ring) =>
    ring.map(([lon, lat]) => {
      const { x, y } = projector.project(lon, lat)
      return [x, y]
    }),
  )
  const simplified = rings.map((ring) => simplifyRing(ring, SIMPLIFY_EPSILON))

  rawPoints += rings.reduce((sum, ring) => sum + ring.length, 0)
  keptPoints += simplified.reduce((sum, ring) => sum + ring.length, 0)

  const outer = rings.reduce((a, b) => (ringCentroid(b).area > ringCentroid(a).area ? b : a))
  districtRings.set(name, outer)
  const centroid = ringCentroid(outer)
  // 记录每个区县投影后的像素包围盒，用于地图点击聚焦时的平滑 viewBox 缩放
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  for (const ring of rings) {
    for (const [x, y] of ring) {
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
    }
  }
  // 行政中心（properties.center）一定落在区内，用作缺省坐标点位的落点；
  // 标签优先用面积质心，质心跑到区外（凹形区县）时退回行政中心。
  const seat = center ? projector.project(center[0], center[1]) : centroid
  const label = pointInRing([centroid.x, centroid.y], outer) ? centroid : seat

  return {
    name,
    adcode,
    d: simplified.map(ringToPath).join(''),
    labelX: round1(label.x),
    labelY: round1(label.y),
    centerX: round1(seat.x),
    centerY: round1(seat.y),
    bounds: {
      x: round1(minX),
      y: round1(minY),
      width: round1(maxX - minX),
      height: round1(maxY - minY),
    },
  }
})

const height = Math.ceil(projector.height / 10) * 10
const output = {
  viewBox: `0 0 ${MAP_WIDTH} ${height}`,
  width: MAP_WIDTH,
  height,
  pad: MAP_PAD,
  bbox,
  districts,
}

function labelRect(x, y, name) {
  const halfWidth = (name.length * LABEL_FONT_SIZE) / 2 + LABEL_PAD_X
  return {
    left: x - halfWidth,
    right: x + halfWidth,
    top: y - LABEL_ABOVE,
    bottom: y + LABEL_BELOW,
  }
}

function distanceToRect(point, rect) {
  const dx = Math.max(rect.left - point.x, 0, point.x - rect.right)
  const dy = Math.max(rect.top - point.y, 0, point.y - rect.bottom)
  return Math.hypot(dx, dy)
}

function rectsOverlap(a, b, gap = 0) {
  return (
    a.left - gap < b.right &&
    a.right + gap > b.left &&
    a.top - gap < b.bottom &&
    a.bottom + gap > b.top
  )
}

function countInside(rect, ring) {
  let inside = 0
  for (let column = 0; column < 3; column += 1) {
    for (let row = 0; row < 5; row += 1) {
      const x = rect.left + ((rect.right - rect.left) * column) / 2
      const y = rect.top + ((rect.bottom - rect.top) * row) / 4
      if (pointInRing([x, y], ring)) inside += 1
    }
  }
  return inside
}

// 标签连同数量徽标一起避让点位：从原质心由近到远寻找候选点，
// 优先完整落在本区县内，并与其他标签保持间距。
function placeLabel(district, ring, districtSites, placedRects) {
  const base = { x: district.labelX, y: district.labelY }
  const radii = [0, 18, 30, 42, 56, 70, 86, 102, 120, 140]
  const directions = 24
  let best = null

  for (const radius of radii) {
    const steps = radius === 0 ? 1 : directions
    for (let step = 0; step < steps; step += 1) {
      const angle = -Math.PI / 2 + (Math.PI * 2 * step) / steps
      const candidate = {
        x: base.x + Math.cos(angle) * radius,
        y: base.y + Math.sin(angle) * radius,
      }
      if (!pointInRing([candidate.x, candidate.y], ring)) continue

      const rect = labelRect(candidate.x, candidate.y, district.name)
      if (districtSites.some((site) => distanceToRect(site, rect) < SITE_CLEARANCE)) continue
      if (placedRects.some((other) => rectsOverlap(rect, other, LABEL_GAP))) continue

      const inside = countInside(rect, ring)
      const score = radius + (15 - inside) * 18
      if (!best || score < best.score) best = { ...candidate, rect, score }
    }
  }

  return best ?? { ...base, rect: labelRect(base.x, base.y, district.name) }
}

const positionedSites = buildSitePositions(sites, output)
const sitesByDistrict = new Map()
for (const site of positionedSites) {
  if (!sitesByDistrict.has(site.district)) sitesByDistrict.set(site.district, [])
  sitesByDistrict.get(site.district).push(site)
}

const placedRects = []
let movedLabels = 0
for (const district of districts) {
  const baseX = district.labelX
  const baseY = district.labelY
  const label = placeLabel(
    district,
    districtRings.get(district.name),
    sitesByDistrict.get(district.name) ?? [],
    placedRects,
  )
  district.labelX = round1(label.x)
  district.labelY = round1(label.y)
  placedRects.push(labelRect(district.labelX, district.labelY, district.name))
  if (Math.hypot(district.labelX - baseX, district.labelY - baseY) > 1) movedLabels += 1
}

await writeFile(OUT, `${JSON.stringify(output, null, 2)}\n`)
console.log(
  `已生成 src/data/map.generated.json：${districts.length} 个区县，viewBox ${output.viewBox}，` +
    `路径点 ${rawPoints} → ${keptPoints}，标签避让 ${movedLabels} 处`,
)
