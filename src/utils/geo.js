// 底图与点位共用的坐标工具：构建期脚本（build-map.mjs / check-data.mjs）和运行期组件都从这里取算法，
// 保证区县轮廓和点位落在同一套坐标里。
import { MAP_PAD, MAP_WIDTH } from '../config.js'

export function round1(value) {
  return Math.round(value * 10) / 10
}

// GeoJSON 的 Polygon / MultiPolygon 统一摊平成「环」的列表，脚本里不用各写一遍。
export function getRings(feature) {
  const { type, coordinates } = feature.geometry
  const polygons = type === 'Polygon' ? [coordinates] : coordinates
  return polygons.flat()
}

// 第一个多边形的外环：判定坐标落在哪个区县、算全市范围都用它。
export function outerRing(feature) {
  return getRings(feature)[0]
}

// 环集合的经纬度包围盒。rings 可以是数组，也可以是 Map.values() 这类可迭代对象。
export function bboxOfRings(rings) {
  let lonMin = Infinity
  let lonMax = -Infinity
  let latMin = Infinity
  let latMax = -Infinity
  for (const ring of rings) {
    for (const [lon, lat] of ring) {
      if (lon < lonMin) lonMin = lon
      if (lon > lonMax) lonMax = lon
      if (lat < latMin) latMin = lat
      if (lat > latMax) latMax = lat
    }
  }
  return { lonMin, lonMax, latMin, latMax }
}

// 等距圆柱投影 + 纬度余弦校正，县域尺度足够。
// 内容区宽度 = width - pad * 2，四周留 pad 像素。
export function createProjector(bbox, { width = MAP_WIDTH, pad = MAP_PAD } = {}) {
  const { lonMin, lonMax, latMin, latMax } = bbox
  const lat0 = (latMin + latMax) / 2
  const cosLat0 = Math.cos((lat0 * Math.PI) / 180)
  const k = (width - pad * 2) / ((lonMax - lonMin) * cosLat0)

  return {
    lat0,
    cosLat0,
    k,
    width,
    pad,
    height: (latMax - latMin) * k + pad * 2,
    project(lon, lat) {
      return {
        x: (lon - lonMin) * cosLat0 * k + pad,
        y: (latMax - lat) * k + pad,
      }
    },
    invert(x, y) {
      return {
        lon: (x - pad) / (cosLat0 * k) + lonMin,
        lat: latMax - (y - pad) / k,
      }
    },
  }
}

// 射线法判断点是否在环内，ring 为 [[x, y], ...]
export function pointInRing(point, ring) {
  const [px, py] = point
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    const crossed = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi
    if (crossed) inside = !inside
  }
  return inside
}

// 同一区县里多个缺省坐标的点位：按 id 排序后角度均分摆成一圈，
// 半径 12 + 5√n，结果确定可复现，不随渲染顺序抖动。
export function ringOffsets(count) {
  if (count <= 0) return []
  if (count === 1) return [{ dx: 0, dy: 0 }]

  const radius = 12 + 5 * Math.sqrt(count)
  return Array.from({ length: count }, (_, index) => {
    const angle = ((-90 + (360 / count) * index) * Math.PI) / 180
    return {
      dx: round1(Math.cos(angle) * radius),
      dy: round1(Math.sin(angle) * radius),
    }
  })
}
