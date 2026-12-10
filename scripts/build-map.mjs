// 把 GeoJSON 投影成 SVG 路径，生成 src/data/map.generated.json。
// 运行期不再做任何坐标计算，PracticeMap.vue 只负责渲染。
//
// 用法：npm run map
import { readFile, writeFile } from 'node:fs/promises'
import { createProjector, pointInRing, round1 } from '../src/utils/geo.js'

const ROOT = new URL('../', import.meta.url)
const SRC = new URL('src/data/geo/suihua-231200.json', ROOT)
const OUT = new URL('src/data/map.generated.json', ROOT)

const WIDTH = 1000
const PAD = 20
const SIMPLIFY_EPSILON = 0.5 // 像素：相邻点距离小于它就直接丢弃

let raw
try {
  raw = JSON.parse(await readFile(SRC, 'utf8'))
} catch (error) {
  console.error(`读取底图失败：${SRC.pathname}\n${error.message}`)
  console.error('请先下载：curl -o src/data/geo/suihua-231200.json https://geo.datav.aliyun.com/areas_v3/bound/231200_full.json')
  process.exit(1)
}

const features = raw.features ?? []
if (features.length === 0) {
  console.error('底图里没有任何 feature，请重新下载底图文件')
  process.exit(1)
}

function getRings(feature) {
  const { type, coordinates } = feature.geometry
  const polygons = type === 'Polygon' ? [coordinates] : coordinates
  return polygons.flat()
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

let lonMin = Infinity
let lonMax = -Infinity
let latMin = Infinity
let latMax = -Infinity
for (const feature of features) {
  for (const ring of getRings(feature)) {
    for (const [lon, lat] of ring) {
      if (lon < lonMin) lonMin = lon
      if (lon > lonMax) lonMax = lon
      if (lat < latMin) latMin = lat
      if (lat > latMax) latMax = lat
    }
  }
}

const projector = createProjector({ lonMin, lonMax, latMin, latMax }, { width: WIDTH, pad: PAD })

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
  const centroid = ringCentroid(outer)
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
  }
})

const height = Math.ceil(projector.height / 10) * 10
const output = {
  viewBox: `0 0 ${WIDTH} ${height}`,
  width: WIDTH,
  height,
  pad: PAD,
  bbox: { lonMin, lonMax, latMin, latMax },
  districts,
}

await writeFile(OUT, `${JSON.stringify(output, null, 2)}\n`)
console.log(
  `已生成 src/data/map.generated.json：${districts.length} 个区县，viewBox ${output.viewBox}，` +
    `路径点 ${rawPoints} → ${keptPoints}`,
)
