import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import {
  bboxOfRings,
  createProjector,
  getRings,
  outerRing,
  pointInRing,
  ringOffsets,
} from '../src/utils/geo.js'
import { MAP_PAD, MAP_WIDTH } from '../src/config.js'

const map = JSON.parse(
  await readFile(new URL('../src/data/map.generated.json', import.meta.url), 'utf8'),
)
const projector = createProjector(map.bbox, { width: map.width, pad: map.pad })

test('投影：边界框四角落在画布内', () => {
  const topLeft = projector.project(map.bbox.lonMin, map.bbox.latMax)
  const bottomRight = projector.project(map.bbox.lonMax, map.bbox.latMin)

  assert.ok(Math.abs(topLeft.x - map.pad) < 1e-9)
  assert.ok(Math.abs(topLeft.y - map.pad) < 1e-9)
  assert.ok(Math.abs(bottomRight.x - (map.width - map.pad)) < 1e-9)
  assert.ok(bottomRight.y <= map.height)
})

test('投影：project 与 invert 互为逆运算', () => {
  const { x, y } = projector.project(126.99, 46.63)
  const { lon, lat } = projector.invert(x, y)

  assert.ok(Math.abs(lon - 126.99) < 1e-9)
  assert.ok(Math.abs(lat - 46.63) < 1e-9)
})

test('投影：纬度越高越靠上，经度越大越靠右', () => {
  const north = projector.project(126.9, 47.4)
  const south = projector.project(126.9, 46.4)
  const east = projector.project(127.4, 46.9)
  const west = projector.project(126.4, 46.9)

  assert.ok(north.y < south.y)
  assert.ok(east.x > west.x)
})

test('射线法：点在环内 / 环外', () => {
  const square = [
    [0, 0],
    [4, 0],
    [4, 4],
    [0, 4],
    [0, 0],
  ]

  assert.equal(pointInRing([2, 2], square), true)
  assert.equal(pointInRing([5, 2], square), false)
  assert.equal(pointInRing([2, -1], square), false)
})

test('环形布局：半径 12+5√n、角度均分、结果可复现', () => {
  assert.deepEqual(ringOffsets(0), [])
  assert.deepEqual(ringOffsets(1), [{ dx: 0, dy: 0 }])

  const offsets = ringOffsets(5)
  const radius = 12 + 5 * Math.sqrt(5)

  assert.equal(offsets.length, 5)
  for (const { dx, dy } of offsets) {
    assert.ok(Math.abs(Math.hypot(dx, dy) - radius) < 0.11, '四舍五入到 0.1 像素以内')
  }
  assert.equal(new Set(offsets.map(({ dx, dy }) => `${dx},${dy}`)).size, 5)
  assert.deepEqual(ringOffsets(5), offsets)
})

test('底图：10 个区县都有路径和落点', () => {
  assert.equal(map.districts.length, 10)
  for (const district of map.districts) {
    assert.ok(district.d.startsWith('M') && district.d.endsWith('Z'), district.name)
    assert.ok(district.labelX > 0 && district.labelX < map.width, district.name)
    assert.ok(district.centerY > 0 && district.centerY < map.height, district.name)
  }
})

test('投影缺省参数与 map.generated.json 记录的一致', () => {
  assert.equal(map.width, MAP_WIDTH)
  assert.equal(map.pad, MAP_PAD)

  // 不传 width / pad 时用 config 里的同一套默认值
  const defaulted = createProjector(map.bbox)
  const explicit = createProjector(map.bbox, { width: MAP_WIDTH, pad: MAP_PAD })
  assert.deepEqual(defaulted.project(126.99, 46.63), explicit.project(126.99, 46.63))
})

test('getRings / outerRing：Polygon 与 MultiPolygon 都能摊平', () => {
  const ring = [
    [0, 0],
    [4, 0],
    [4, 4],
    [0, 4],
    [0, 0],
  ]
  const hole = [
    [1, 1],
    [2, 1],
    [2, 2],
    [1, 2],
    [1, 1],
  ]

  const polygon = { geometry: { type: 'Polygon', coordinates: [ring, hole] } }
  assert.equal(getRings(polygon).length, 2)
  assert.deepEqual(outerRing(polygon), ring)

  const multi = { geometry: { type: 'MultiPolygon', coordinates: [[ring, hole], [hole]] } }
  assert.equal(getRings(multi).length, 3)
  assert.deepEqual(outerRing(multi), ring)
})

test('bboxOfRings：包住所有环的最小经纬度框', () => {
  const bbox = bboxOfRings([
    [
      [125.0, 46.0],
      [127.0, 46.0],
      [127.0, 47.0],
    ],
    [
      [126.0, 45.5],
      [126.5, 47.5],
    ],
  ])

  assert.deepEqual(bbox, { lonMin: 125.0, lonMax: 127.0, latMin: 45.5, latMax: 47.5 })
})

test('bboxOfRings：底图源数据算出的范围与 map.generated.json 一致', async () => {
  const geo = JSON.parse(
    await readFile(new URL('../src/data/geo/suihua-231200.json', import.meta.url), 'utf8'),
  )

  assert.deepEqual(bboxOfRings(geo.features.flatMap(getRings)), map.bbox)
})
