<script setup>
import { computed, ref } from 'vue'
import SectionTitle from './SectionTitle.vue'
import { useSiteData } from '../composables/useSiteData.js'

const { evaluation } = useSiteData()

const activeStageId = ref(evaluation.caseStudy.stages[0]?.id ?? '')
const activeComparisonId = ref(evaluation.comparisons[0]?.id ?? '')
const activeDimId = ref(evaluation.dimensions[0]?.id ?? '')

const activeComparison = computed(
  () => evaluation.comparisons.find((c) => c.id === activeComparisonId.value) ?? evaluation.comparisons[0],
)
const activeDimension = computed(
  () => evaluation.dimensions.find((d) => d.id === activeDimId.value) ?? evaluation.dimensions[0],
)

// 四维纯 SVG 雷达图几何（零外部图表库）
const CX = 180
const CY = 160
const RADIUS = 104
// 顺时针四个轴：上（提出问题）、右（运用理论）、下（使用证据）、左（提出建议）
const ANGLES = [-Math.PI / 2, 0, Math.PI / 2, Math.PI]
const RINGS = [25, 50, 75, 100]

function axisPoint(index, pct) {
  const r = (Math.max(0, Math.min(100, pct)) / 100) * RADIUS
  return {
    x: +(CX + Math.cos(ANGLES[index]) * r).toFixed(1),
    y: +(CY + Math.sin(ANGLES[index]) * r).toFixed(1),
  }
}

function polygonPoints(scores) {
  return scores
    .map((score, idx) => {
      const p = axisPoint(idx, score)
      return `${p.x},${p.y}`
    })
    .join(' ')
}

const ringPolygons = RINGS.map((pct) => ({
  pct,
  points: polygonPoints([pct, pct, pct, pct]),
}))

const labelPositions = [
  { x: CX, y: CY - RADIUS - 18, anchor: 'middle' },
  { x: CX + RADIUS + 14, y: CY + 5, anchor: 'start' },
  { x: CX, y: CY + RADIUS + 24, anchor: 'middle' },
  { x: CX - RADIUS - 14, y: CY + 5, anchor: 'end' },
]

const seriesAPoints = computed(() => polygonPoints(activeComparison.value.seriesA.scores))
const seriesBPoints = computed(() => polygonPoints(activeComparison.value.seriesB.scores))

const seriesADots = computed(() =>
  activeComparison.value.seriesA.scores.map((score, idx) => ({
    ...axisPoint(idx, score),
    score,
    dimId: evaluation.dimensions[idx]?.id ?? '',
  })),
)

const seriesBDots = computed(() =>
  activeComparison.value.seriesB.scores.map((score, idx) => ({
    ...axisPoint(idx, score),
    score,
    dimId: evaluation.dimensions[idx]?.id ?? '',
  })),
)
</script>

<template>
  <div class="eval-hub container">
    <SectionTitle
      data-reveal
      index="02"
      kicker="SPIRAL CASE & FOUR-DIMENSIONAL EVALUATION"
      title="破局“双断档”与四维过程性评价看板"
      description="打破县域高中“唯高考成绩论”的单一评价壁垒，以示范实践课打通选考、未选考与大学三阶衔接，以提出问题、运用理论、使用证据、提出建议四项标准量化衡量育人实效。"
    />

    <!-- 上半区：示范实践课螺旋衔接链 -->
    <div class="case-panel" data-reveal>
      <div class="case-panel__head">
        <div>
          <p class="case-panel__kicker">SPIRAL PRACTICE CASE · 螺旋上升示范课</p>
          <h3 class="case-panel__title">{{ evaluation.caseStudy.title }}</h3>
          <p class="case-panel__sub">{{ evaluation.caseStudy.subtitle }}</p>
        </div>
        <span class="case-panel__badge">高大衔接三阶递进</span>
      </div>

      <div class="stage-grid">
        <article
          v-for="(stage, idx) in evaluation.caseStudy.stages"
          :key="stage.id"
          class="stage-card"
          :class="{ 'is-active': activeStageId === stage.id }"
          @click="activeStageId = stage.id"
        >
          <div class="stage-card__top">
            <span class="stage-card__step">STEP 0{{ idx + 1 }}</span>
            <span class="stage-card__badge">{{ stage.badge }}</span>
          </div>
          <h4 class="stage-card__title">{{ stage.title }}</h4>
          <p class="stage-card__role">核心定位：{{ stage.role }}</p>
          <ul class="stage-card__list">
            <li v-for="act in stage.actions" :key="act">{{ act }}</li>
          </ul>
          <div class="stage-card__output">
            <span>阶段产出</span>
            <strong>{{ stage.output }}</strong>
          </div>
        </article>
      </div>
    </div>

    <!-- 下半区：四维过程性评价雷达与量表 -->
    <div class="eval-grid" data-reveal>
      <!-- 左翼：纯 SVG 四维雷达 + 对照条形指标 -->
      <div class="eval-board">
        <div class="eval-board__head">
          <div>
            <p class="eval-board__kicker">PROCESS EVALUATION DASHBOARD</p>
            <h3 class="eval-board__title">思政实践四维过程性评价对照</h3>
          </div>
          <div class="eval-tabs" role="tablist" aria-label="切换对照实验视图">
            <button
              v-for="comp in evaluation.comparisons"
              :key="comp.id"
              type="button"
              role="tab"
              class="eval-tab"
              :class="{ 'is-active': activeComparisonId === comp.id }"
              :aria-selected="activeComparisonId === comp.id"
              @click="activeComparisonId = comp.id"
            >
              {{ comp.label }}
            </button>
          </div>
        </div>

        <p class="eval-board__sub">{{ activeComparison.subtitle }}</p>

        <div class="eval-board__body">
          <!-- 纯 SVG 四维雷达 -->
          <div class="radar-wrap">
            <svg
              class="radar-svg"
              viewBox="0 0 360 320"
              role="img"
              :aria-label="`${activeComparison.label} 四维评价雷达图`"
            >
              <!-- 同心网格 -->
              <polygon
                v-for="ring in ringPolygons"
                :key="ring.pct"
                class="radar-ring"
                :points="ring.points"
              />
              <!-- 四条坐标轴 -->
              <line
                v-for="(_, idx) in ANGLES"
                :key="`axis-${idx}`"
                class="radar-axis"
                :x1="CX"
                :y1="CY"
                :x2="axisPoint(idx, 100).x"
                :y2="axisPoint(idx, 100).y"
              />

              <!-- 对照组 B -->
              <polygon
                class="radar-poly radar-poly--b"
                :points="seriesBPoints"
                :fill="activeComparison.seriesB.color"
                :stroke="activeComparison.seriesB.color"
              />
              <!-- 试点/主组 A -->
              <polygon
                class="radar-poly radar-poly--a"
                :points="seriesAPoints"
                :fill="activeComparison.seriesA.color"
                :stroke="activeComparison.seriesA.color"
              />

              <!-- 数据点 -->
              <circle
                v-for="(dot, idx) in seriesBDots"
                :key="`b-${idx}`"
                class="radar-dot"
                :cx="dot.x"
                :cy="dot.y"
                r="4"
                :fill="activeComparison.seriesB.color"
                @click="activeDimId = dot.dimId"
              />
              <circle
                v-for="(dot, idx) in seriesADots"
                :key="`a-${idx}`"
                class="radar-dot radar-dot--a"
                :cx="dot.x"
                :cy="dot.y"
                r="5.5"
                :fill="activeComparison.seriesA.color"
                @click="activeDimId = dot.dimId"
              />

              <!-- 维度标签（可点击联动右侧量表） -->
              <text
                v-for="(dim, idx) in evaluation.dimensions"
                :key="dim.id"
                class="radar-label"
                :class="{ 'is-active': activeDimId === dim.id }"
                :x="labelPositions[idx].x"
                :y="labelPositions[idx].y"
                :text-anchor="labelPositions[idx].anchor"
                @click="activeDimId = dim.id"
              >
                {{ dim.name }}
              </text>
            </svg>

            <div class="radar-legend">
              <span>
                <i :style="{ background: activeComparison.seriesA.color }"></i>
                {{ activeComparison.seriesA.name }}
              </span>
              <span>
                <i :style="{ background: activeComparison.seriesB.color }"></i>
                {{ activeComparison.seriesB.name }}
              </span>
            </div>
          </div>

          <!-- 数值对照条 -->
          <div class="metric-bars">
            <button
              v-for="(dim, idx) in evaluation.dimensions"
              :key="`bar-${dim.id}`"
              type="button"
              class="metric-row"
              :class="{ 'is-active': activeDimId === dim.id }"
              @click="activeDimId = dim.id"
            >
              <div class="metric-row__top">
                <span class="metric-row__name">0{{ idx + 1 }} · {{ dim.name }}</span>
                <span class="metric-row__delta">
                  <strong>{{ activeComparison.seriesA.scores[idx] }}</strong>
                  <small>vs {{ activeComparison.seriesB.scores[idx] }}</small>
                  <em
                    v-if="activeComparison.seriesA.scores[idx] - activeComparison.seriesB.scores[idx] > 0"
                  >
                    +{{ activeComparison.seriesA.scores[idx] - activeComparison.seriesB.scores[idx] }}
                  </em>
                </span>
              </div>
              <div class="metric-row__tracks">
                <div class="metric-track">
                  <span
                    class="metric-fill"
                    :style="{
                      width: `${activeComparison.seriesA.scores[idx]}%`,
                      background: activeComparison.seriesA.color,
                    }"
                  ></span>
                </div>
                <div class="metric-track metric-track--sub">
                  <span
                    class="metric-fill"
                    :style="{
                      width: `${activeComparison.seriesB.scores[idx]}%`,
                      background: activeComparison.seriesB.color,
                    }"
                  ></span>
                </div>
              </div>
            </button>

            <p class="eval-insight">
              <strong>核心研判：</strong>{{ activeComparison.insight }}
            </p>
          </div>
        </div>
      </div>

      <!-- 右翼：四维衔接评价量表详卡 -->
      <aside class="rubric-card">
        <div class="rubric-card__head">
          <p class="rubric-card__kicker">RUBRIC STANDARD · 评价量表细则</p>
          <h3 class="rubric-card__title">高大衔接能力进阶标尺</h3>
        </div>

        <div class="rubric-pills" role="tablist" aria-label="选择评价维度">
          <button
            v-for="(dim, idx) in evaluation.dimensions"
            :key="`pill-${dim.id}`"
            type="button"
            role="tab"
            class="rubric-pill"
            :class="{ 'is-active': activeDimId === dim.id }"
            :aria-selected="activeDimId === dim.id"
            @click="activeDimId = dim.id"
          >
            <span>0{{ idx + 1 }}</span>
            <span>{{ dim.name }}</span>
          </button>
        </div>

        <div v-if="activeDimension" class="rubric-detail">
          <div class="rubric-block rubric-block--warn">
            <span class="rubric-block__label">衔接断档典型表现</span>
            <p>{{ activeDimension.painPoint }}</p>
          </div>

          <div class="rubric-block">
            <span class="rubric-block__label">县中阶段达标要求（起点）</span>
            <p>{{ activeDimension.highSchoolGoal }}</p>
          </div>

          <div class="rubric-block">
            <span class="rubric-block__label">大学阶段进阶要求（衔接）</span>
            <p>{{ activeDimension.universityGoal }}</p>
          </div>

          <div class="rubric-block rubric-block--tip">
            <span class="rubric-block__label">助教与教师过程批改要点</span>
            <p>{{ activeDimension.assistantTip }}</p>
          </div>
        </div>
      </aside>
    </div>

    <p class="eval-disclaimer">{{ evaluation.disclaimer }}</p>
  </div>
</template>

<style scoped>
.eval-hub {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

/* 上半区：示范课螺旋衔接链 */
.case-panel {
  padding: clamp(20px, 2.5vw, 28px);
  border: 1px solid var(--line);
  border-top: 3px solid var(--color-crimson);
  border-radius: var(--radius-panel);
  background: var(--color-white);
  box-shadow: var(--shadow-sm);
}

.case-panel__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
}

.case-panel__kicker {
  color: var(--color-crimson);
  font-size: 11px;
  font-weight: var(--fw-semibold);
  letter-spacing: 0.14em;
}

.case-panel__title {
  margin-top: 4px;
  color: var(--color-navy);
  font-size: var(--fs-24);
}

.case-panel__sub {
  margin-top: 4px;
  color: var(--text-muted);
  font-size: var(--fs-14);
}

.case-panel__badge {
  padding: 5px 12px;
  border: 1px solid rgba(198, 159, 85, 0.4);
  border-radius: var(--radius-pill);
  background: var(--color-gold-soft);
  color: var(--color-gold-deep);
  font-size: var(--fs-12);
  font-weight: var(--fw-semibold);
}

.stage-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-4);
  margin-top: var(--space-5);
}

.stage-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: var(--space-5);
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--bg-surface-muted);
  cursor: pointer;
  transition:
    transform var(--dur-micro) var(--ease),
    border-color var(--dur-micro) var(--ease),
    background-color var(--dur-micro) var(--ease),
    box-shadow var(--dur-panel) var(--ease);
}

.stage-card:hover {
  border-color: var(--color-gold);
  transform: translateY(-2px);
}

.stage-card.is-active {
  border-color: var(--color-crimson);
  background: linear-gradient(155deg, #ffffff 0%, #fcf4f4 100%);
  box-shadow: var(--shadow-sm);
}

.stage-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.stage-card__step {
  color: var(--color-gold-deep);
  font-family: var(--font-serif);
  font-size: var(--fs-13);
  font-weight: var(--fw-bold);
  letter-spacing: 0.08em;
}

.stage-card.is-active .stage-card__step {
  color: var(--color-crimson);
}

.stage-card__badge {
  padding: 2px 9px;
  border-radius: var(--radius-pill);
  background: var(--color-navy-soft);
  color: var(--color-navy);
  font-size: 11px;
  font-weight: var(--fw-semibold);
}

.stage-card.is-active .stage-card__badge {
  background: var(--color-crimson);
  color: var(--color-white);
}

.stage-card__title {
  color: var(--color-navy);
  font-size: var(--fs-16);
  line-height: 1.4;
}

.stage-card__role {
  color: var(--color-gold-deep);
  font-size: var(--fs-13);
  font-weight: var(--fw-medium);
}

.stage-card__list {
  display: grid;
  gap: 7px;
  margin-top: 2px;
  color: var(--text-secondary);
  font-size: var(--fs-13);
  line-height: 1.62;
}

.stage-card__list li {
  position: relative;
  padding-left: 14px;
}

.stage-card__list li::before {
  content: '';
  position: absolute;
  top: 8px;
  left: 0;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-gold);
}

.stage-card.is-active .stage-card__list li::before {
  background: var(--color-crimson);
}

.stage-card__output {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px dashed var(--line-strong);
  font-size: var(--fs-12);
}

.stage-card__output span {
  color: var(--text-muted);
}

.stage-card__output strong {
  color: var(--color-navy);
  font-size: var(--fs-13);
}

/* 下半区：四维评价看板 + 量表详卡 */
.eval-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.38fr) minmax(320px, 0.92fr);
  gap: var(--space-5);
  align-items: stretch;
}

.eval-board {
  padding: clamp(20px, 2.4vw, 28px);
  border: 1px solid var(--line);
  border-radius: var(--radius-panel);
  background: var(--color-white);
  box-shadow: var(--shadow-sm);
}

.eval-board__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
}

.eval-board__kicker {
  color: var(--color-gold-deep);
  font-size: 11px;
  font-weight: var(--fw-semibold);
  letter-spacing: 0.14em;
}

.eval-board__title {
  margin-top: 2px;
  color: var(--color-navy);
  font-size: var(--fs-20);
}

.eval-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.eval-tab {
  padding: 6px 12px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-pill);
  background: var(--bg-surface-muted);
  color: var(--text-secondary);
  font-size: var(--fs-12);
  font-weight: var(--fw-medium);
  transition:
    background-color var(--dur-micro) var(--ease),
    border-color var(--dur-micro) var(--ease),
    color var(--dur-micro) var(--ease);
}

.eval-tab:hover:not(.is-active) {
  border-color: var(--color-crimson);
  color: var(--color-crimson);
}

.eval-tab.is-active {
  border-color: var(--color-crimson);
  background: var(--color-crimson);
  color: var(--color-white);
}

.eval-board__sub {
  margin-top: var(--space-2);
  color: var(--text-muted);
  font-size: var(--fs-13);
}

.eval-board__body {
  display: grid;
  grid-template-columns: minmax(250px, 0.95fr) minmax(0, 1.05fr);
  gap: var(--space-5);
  align-items: center;
  margin-top: var(--space-4);
}

.radar-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--space-3);
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--bg-surface-muted);
}

.radar-svg {
  width: 100%;
  max-width: 310px;
  height: auto;
  overflow: visible;
}

.radar-ring {
  fill: none;
  stroke: rgba(18, 33, 54, 0.12);
  stroke-width: 1;
}

.radar-axis {
  stroke: rgba(18, 33, 54, 0.16);
  stroke-width: 1;
  stroke-dasharray: 3 3;
}

.radar-poly {
  stroke-width: 2;
  transition: all 340ms var(--ease);
}

.radar-poly--a {
  fill-opacity: 0.24;
}

.radar-poly--b {
  fill-opacity: 0.14;
  stroke-dasharray: 5 4;
}

.radar-dot {
  stroke: #ffffff;
  stroke-width: 1.5;
  cursor: pointer;
  transition: all 340ms var(--ease);
}

.radar-label {
  fill: var(--text-secondary);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: fill var(--dur-micro) var(--ease);
}

.radar-label:hover,
.radar-label.is-active {
  fill: var(--color-crimson);
}

.radar-legend {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-top: 8px;
  color: var(--text-secondary);
  font-size: var(--fs-12);
}

.radar-legend span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.radar-legend i {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 3px;
}

.metric-bars {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.metric-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--color-white);
  text-align: left;
  transition:
    border-color var(--dur-micro) var(--ease),
    background-color var(--dur-micro) var(--ease);
}

.metric-row:hover {
  border-color: var(--color-gold);
}

.metric-row.is-active {
  border-color: var(--color-crimson);
  background: var(--color-crimson-soft);
}

.metric-row__top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

.metric-row__name {
  color: var(--color-navy);
  font-size: var(--fs-14);
  font-weight: var(--fw-semibold);
}

.metric-row__delta {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  font-size: var(--fs-12);
}

.metric-row__delta strong {
  color: var(--color-crimson);
  font-family: var(--font-serif);
  font-size: var(--fs-18);
}

.metric-row__delta small {
  color: var(--text-muted);
}

.metric-row__delta em {
  padding: 1px 6px;
  border-radius: var(--radius-pill);
  background: rgba(158, 27, 36, 0.12);
  color: var(--color-crimson);
  font-style: normal;
  font-weight: var(--fw-semibold);
}

.metric-row__tracks {
  display: grid;
  gap: 4px;
}

.metric-track {
  height: 7px;
  overflow: hidden;
  border-radius: var(--radius-pill);
  background: var(--bg-paper-alt);
}

.metric-track--sub {
  height: 5px;
  opacity: 0.72;
}

.metric-fill {
  display: block;
  height: 100%;
  border-radius: var(--radius-pill);
  transition: width 380ms var(--ease);
}

.eval-insight {
  margin-top: 4px;
  padding: 10px 12px;
  border-left: 3px solid var(--color-gold);
  border-radius: 8px;
  background: var(--color-gold-soft);
  color: var(--text-secondary);
  font-size: var(--fs-13);
  line-height: 1.65;
}

.eval-insight strong {
  color: var(--color-navy);
}

/* 右翼：深海青墨四维量表详卡 */
.rubric-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: clamp(20px, 2.4vw, 26px);
  border: 1px solid rgba(231, 207, 154, 0.32);
  border-radius: var(--radius-panel);
  background: linear-gradient(155deg, #122136 0%, #1c314e 62%, #341621 100%);
  color: var(--color-white);
  box-shadow: var(--shadow-md);
}

.rubric-card__kicker {
  color: var(--color-gold-light);
  font-size: 11px;
  letter-spacing: 0.14em;
}

.rubric-card__title {
  margin-top: 3px;
  color: var(--color-white);
  font-size: var(--fs-20);
}

.rubric-pills {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.rubric-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.86);
  font-size: var(--fs-13);
  font-weight: var(--fw-medium);
  transition:
    border-color var(--dur-micro) var(--ease),
    background-color var(--dur-micro) var(--ease);
}

.rubric-pill span:first-child {
  color: var(--color-gold-light);
  font-family: var(--font-serif);
  font-weight: var(--fw-bold);
}

.rubric-pill:hover {
  border-color: rgba(231, 207, 154, 0.55);
}

.rubric-pill.is-active {
  border-color: var(--color-gold-light);
  background: rgba(198, 159, 85, 0.24);
  color: var(--color-white);
  font-weight: var(--fw-semibold);
}

.rubric-detail {
  display: grid;
  gap: 10px;
}

.rubric-block {
  padding: 11px 13px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.06);
  font-size: var(--fs-13);
  line-height: 1.65;
  color: rgba(242, 240, 234, 0.9);
}

.rubric-block--warn {
  border-color: rgba(231, 148, 155, 0.35);
  background: rgba(164, 29, 41, 0.22);
}

.rubric-block--tip {
  border-color: rgba(231, 207, 154, 0.42);
  background: rgba(198, 159, 85, 0.16);
}

.rubric-block__label {
  display: block;
  margin-bottom: 4px;
  color: var(--color-gold-light);
  font-size: 11px;
  font-weight: var(--fw-semibold);
  letter-spacing: 0.06em;
}

.eval-disclaimer {
  color: var(--text-muted);
  font-size: var(--fs-12);
  text-align: center;
}

@media (max-width: 1080px) {
  .eval-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 900px) {
  .stage-grid {
    grid-template-columns: 1fr;
  }

  .eval-board__body {
    grid-template-columns: 1fr;
  }
}
</style>
