import test from 'node:test'
import assert from 'node:assert/strict'
import { formatDate, formatPeriod, pad2 } from '../src/utils/format.js'

test('pad2：个位数补零，两位及以上原样', () => {
  assert.equal(pad2(1), '01')
  assert.equal(pad2(9), '09')
  assert.equal(pad2(10), '10')
  assert.equal(pad2(12), '12')
  assert.equal(pad2(0), '00')
})

test('formatDate：YYYY-MM-DD 转中文日期，去掉月份和日期的前导零', () => {
  assert.equal(formatDate('2025-07-03'), '2025年7月3日')
  assert.equal(formatDate('2025-12-31'), '2025年12月31日')
  assert.equal(formatDate('2025-01-09'), '2025年1月9日')
})

test('formatDate：格式不对时原样返回，不抛错', () => {
  assert.equal(formatDate('2025/07/03'), '2025/07/03')
  assert.equal(formatDate('待定'), '待定')
  assert.equal(formatDate(''), '')
  assert.equal(formatDate(undefined), '')
  assert.equal(formatDate(null), '')
})

test('formatPeriod：按 ~ 拆成起止日期，两端各自 trim', () => {
  assert.equal(formatPeriod('2025-07-01~2025-07-15'), '2025年7月1日 — 2025年7月15日')
  assert.equal(formatPeriod('2025-07-01 ~ 2025-07-15'), '2025年7月1日 — 2025年7月15日')
})

test('formatPeriod：只有一段或格式不对时保持可读', () => {
  assert.equal(formatPeriod('2025-07-01'), '2025年7月1日')
  assert.equal(formatPeriod('待定'), '待定')
  assert.equal(formatPeriod(undefined), '')
})
