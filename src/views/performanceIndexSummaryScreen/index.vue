<template>
  <div class="screen-viewport">
    <div class="screen-stage-shell" :style="stageShellStyle">
      <div class="screen-stage" :style="stageStyle">
        <div class="screen-page" :class="{ 'board-mode': isFullscreen }">
        <div class="screen-bg screen-bg-grid"></div>
        <div class="screen-bg screen-bg-glow screen-bg-glow-left"></div>
        <div class="screen-bg screen-bg-glow screen-bg-glow-right"></div>

        <header class="screen-header">
          <div class="header-block header-meta">
            <div class="meta-label">STAT RANGE</div>
            <div class="meta-value">{{ summaryDateRange }}</div>
            <div class="meta-sub">Alarm performance and system health overview</div>
            <div class="refresh-badge" :class="{ active: autoRotateEnabled }">
              <span class="badge-dot"></span>
              {{ autoRotateEnabled ? 'LIVE REFRESH' : 'PAUSED' }}
            </div>
          </div>

          <div class="header-block header-title">
            <div class="title-mark"></div>
            <div class="title-main">报警绩效总览大屏</div>
            <div class="title-sub">Alarm Performance Overview</div>
          </div>

          <div class="header-block header-actions">
            <div class="time-panel">
              <span class="time-label">LOCAL TIME</span>
              <span class="time-value">{{ currentTime }}</span>
            </div>
            <div class="action-row">
              <button type="button" class="action-btn" @click="toggleAutoRotate">
                {{ autoRotateEnabled ? '暂停轮播' : '开启轮播' }}
              </button>
              <button type="button" class="action-btn action-btn-strong" @click="toggleFullscreen">
                {{ isFullscreen ? '退出全屏' : '进入全屏' }}
              </button>
            </div>
            <el-tree-select
              class="area-select"
              placeholder="请选择区域"
              clearable
              size="large"
              node-key="id"
              :data="areaTreeData"
              :props="{ label: 'label', children: 'children' }"
              v-model="selectedAreaId"
              @change="handleAreaChange"
            />
          </div>
        </header>

        <section class="summary-ribbon">
          <div class="summary-item">
            <span class="summary-label">Current Area</span>
            <span class="summary-value">{{ currentAreaName }}</span>
          </div>
          <div class="summary-item" :class="{ 'is-alert': currentData.alarmHealthy.score < 85 }">
            <span class="summary-label">Health Score</span>
            <span class="summary-value"><AnimatedNumber :value="currentData.alarmHealthy.score" /></span>
          </div>
          <div class="summary-item" :class="{ 'is-alert': currentData.alarmHealthy.score < 85 }">
            <span class="summary-label">Health Level</span>
            <span class="summary-value">{{ currentData.alarmHealthy.level }}</span>
          </div>
          <div class="summary-item" :class="{ 'is-alert': currentData.statisticalIndicators.alarmCount > 1000 }">
            <span class="summary-label">Alarm Count</span>
            <span class="summary-value"><AnimatedNumber :value="currentData.statisticalIndicators.alarmCount" /></span>
          </div>
          <div class="summary-item" :class="{ 'is-alert': currentData.statisticalIndicators.instantAlarmCount > 140 }">
            <span class="summary-label">Instant Alarm</span>
            <span class="summary-value"><AnimatedNumber :value="currentData.statisticalIndicators.instantAlarmCount" /></span>
          </div>
          <div class="summary-item" :class="{ 'is-alert': currentData.statisticalIndicators.jitterAlarmCount > 100 }">
            <span class="summary-label">Jitter Alarm</span>
            <span class="summary-value"><AnimatedNumber :value="currentData.statisticalIndicators.jitterAlarmCount" /></span>
          </div>
        </section>

        <main class="dashboard-grid">
          <section class="panel panel-indicators">
            <div class="panel-header">
              <div>
                <h3>统计指标</h3>
                <p>Core KPI scan</p>
              </div>
              <span class="panel-tag">Metrics</span>
            </div>
            <div class="panel-body">
              <StatisticalIndicators :data="currentData.statisticalIndicators" />
            </div>
          </section>

          <section class="panel panel-health" :class="{ 'panel-alert': currentData.alarmHealthy.score < 85 }">
            <div class="panel-header">
              <div>
                <h3>系统健康度</h3>
                <p>Score and status</p>
              </div>
              <span class="panel-tag">Health</span>
            </div>
            <div class="panel-body">
              <AlarmHealthy :data="currentData.alarmHealthy" />
            </div>
          </section>

          <section class="panel panel-rate" :class="{ 'panel-alert': currentData.occurrenceRate.hourlyAvgAlarm.value > 6 }">
            <div class="panel-header">
              <div>
                <h3>发生速率</h3>
                <p>Rate across time windows</p>
              </div>
              <span class="panel-tag">Rate</span>
            </div>
            <div class="panel-body">
              <ScreenTable :data="currentData.occurrenceRate" />
            </div>
          </section>

          <section class="panel panel-performance">
            <div class="panel-header">
              <div>
                <h3>性能指标</h3>
                <p>Confirm and recovery efficiency</p>
              </div>
              <span class="panel-tag">Performance</span>
            </div>
            <div class="panel-body">
              <ScreenTable2 :data="currentData.performanceIndex" />
            </div>
          </section>

          <section class="panel panel-topten">
            <div class="panel-header">
              <div>
                <h3>报警 TOP10</h3>
                <p>Hot point ranking</p>
              </div>
              <span class="panel-tag">Top 10</span>
            </div>
            <div class="panel-body">
              <AlarmTopTen :data="currentData.alarmTopTen" />
            </div>
          </section>

          <section class="panel panel-records" :class="{ 'panel-alert': currentData.alarmFloodRecords.some(item => item.count > 30) }">
            <div class="panel-header">
              <div>
                <h3>泛滥记录</h3>
                <p>Key flood events</p>
              </div>
              <span class="panel-tag">Records</span>
            </div>
            <div class="panel-body">
              <ScreenTable3 :data="currentData.alarmFloodRecords" />
            </div>
          </section>

          <section class="panel panel-priority">
            <div class="panel-header">
              <div>
                <h3>优先级分布</h3>
                <p>Alarm level structure</p>
              </div>
              <span class="panel-tag">Priority</span>
            </div>
            <div class="panel-body">
              <PieChart :data="currentData.alarmPriorityDistribution" />
            </div>
          </section>
        </main>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import StatisticalIndicators from './components/StatisticalIndicators.vue'
import AlarmHealthy from './components/AlarmHealthy.vue'
import AlarmTopTen from './components/AlarmTopTen.vue'
import PieChart from './components/PieChart.vue'
import ScreenTable from './components/ScreenTable.vue'
import ScreenTable2 from './components/ScreenTable2.vue'
import ScreenTable3 from './components/ScreenTable3.vue'
import AnimatedNumber from './components/AnimatedNumber.vue'
import { areaTreeData, flatAreaList, getPerformanceIndexDataByArea } from '@/mock/screenData'
import type { PerformanceIndexData } from '@/mock/screenData'

const DESIGN_WIDTH = 1920
const DESIGN_HEIGHT = 1080

const selectedAreaId = ref<number | null>(null)
const currentData = ref<PerformanceIndexData>(getPerformanceIndexDataByArea(0))
const currentTime = ref('')
const isFullscreen = ref(Boolean(document.fullscreenElement))
const autoRotateEnabled = ref(true)
const viewportWidth = ref(window.innerWidth)
const viewportHeight = ref(window.innerHeight)

let timer: ReturnType<typeof setInterval> | null = null
let rotateTimer: ReturnType<typeof setInterval> | null = null

const rotatableAreaIds = flatAreaList.filter(item => item.id !== 0).map(item => item.id)

const stageScale = computed(() => {
  return Math.min(viewportWidth.value / DESIGN_WIDTH, 1)
})

const stageStyle = computed(() => ({
  width: `${DESIGN_WIDTH}px`,
  height: `${DESIGN_HEIGHT}px`,
  transform: `scale(${stageScale.value})`,
  transformOrigin: 'top left',
}))

const stageShellStyle = computed(() => ({
  width: `${DESIGN_WIDTH * stageScale.value}px`,
  minHeight: `${DESIGN_HEIGHT * stageScale.value}px`,
}))

const updateViewport = () => {
  viewportWidth.value = window.innerWidth
  viewportHeight.value = window.innerHeight
}

const updateClock = () => {
  const now = new Date()
  const yyyy = now.getFullYear()
  const mm = `${now.getMonth() + 1}`.padStart(2, '0')
  const dd = `${now.getDate()}`.padStart(2, '0')
  const hh = `${now.getHours()}`.padStart(2, '0')
  const mi = `${now.getMinutes()}`.padStart(2, '0')
  const ss = `${now.getSeconds()}`.padStart(2, '0')
  currentTime.value = `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`
}

const applyArea = (areaId: number | null) => {
  selectedAreaId.value = areaId
  currentData.value = getPerformanceIndexDataByArea(areaId || 0)
}

const handleAreaChange = (value: number) => {
  applyArea(value || 0)
}

const rotateArea = () => {
  if (!autoRotateEnabled.value || !rotatableAreaIds.length) return
  const currentIndex = rotatableAreaIds.findIndex(id => id === (selectedAreaId.value ?? rotatableAreaIds[0]))
  const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % rotatableAreaIds.length
  applyArea(rotatableAreaIds[nextIndex] ?? 0)
}

const startAutoRotate = () => {
  if (rotateTimer) clearInterval(rotateTimer)
  if (!autoRotateEnabled.value) return
  rotateTimer = setInterval(rotateArea, 5000)
}

const toggleAutoRotate = () => {
  autoRotateEnabled.value = !autoRotateEnabled.value
  startAutoRotate()
}

const updateFullscreenState = () => {
  isFullscreen.value = Boolean(document.fullscreenElement)
}

const toggleFullscreen = async () => {
  const root = document.documentElement
  if (!document.fullscreenElement) {
    await root.requestFullscreen()
  } else {
    await document.exitFullscreen()
  }
}

const currentAreaName = computed(() => {
  const area = flatAreaList.find(item => item.id === (selectedAreaId.value ?? 0))
  return area?.name || '全部区域'
})

const summaryDateRange = computed(() => {
  const end = new Date()
  const start = new Date(end)
  start.setDate(end.getDate() - 29)

  const formatDate = (date: Date) => {
    const yyyy = date.getFullYear()
    const mm = `${date.getMonth() + 1}`.padStart(2, '0')
    const dd = `${date.getDate()}`.padStart(2, '0')
    return `${yyyy}-${mm}-${dd}`
  }

  return `${formatDate(start)} ~ ${formatDate(end)}`
})

onMounted(() => {
  document.body.classList.add('screen-board-mode')
  updateClock()
  updateViewport()
  applyArea(0)
  timer = setInterval(updateClock, 1000)
  startAutoRotate()
  document.addEventListener('fullscreenchange', updateFullscreenState)
  window.addEventListener('resize', updateViewport)
})

onUnmounted(() => {
  document.body.classList.remove('screen-board-mode')
  if (timer) clearInterval(timer)
  if (rotateTimer) clearInterval(rotateTimer)
  document.removeEventListener('fullscreenchange', updateFullscreenState)
  window.removeEventListener('resize', updateViewport)
})
</script>

<style lang="scss" scoped>
* {
  box-sizing: border-box;
}

.screen-viewport {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow-x: auto;
  overflow-y: auto;
  background: #020814;
}

.screen-stage-shell {
  width: 100%;
  min-height: 100%;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 0 0 24px;
  margin: 0 auto;
}

.screen-stage {
  position: relative;
  flex: 0 0 auto;
}

.screen-page {
  --panel-bg: rgba(7, 28, 50, 0.78);
  --panel-border: rgba(96, 189, 255, 0.2);
  --panel-highlight: rgba(44, 199, 255, 0.22);
  --text-main: #ecf7ff;
  --text-sub: rgba(208, 233, 255, 0.66);
  --accent: #63d6ff;
  width: 1920px;
  min-height: 1080px;
  height: auto;
  position: relative;
  padding: 18px;
  overflow: visible;
  background:
    radial-gradient(circle at 15% 18%, rgba(38, 173, 255, 0.15), transparent 22%),
    radial-gradient(circle at 85% 14%, rgba(0, 255, 191, 0.09), transparent 18%),
    radial-gradient(circle at 50% 100%, rgba(78, 116, 255, 0.16), transparent 25%),
    linear-gradient(180deg, #071425 0%, #030b16 100%);
  color: var(--text-main);
}

.screen-page.board-mode {
  padding: 10px;
}

.screen-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.screen-bg-grid {
  background-image:
    linear-gradient(rgba(127, 197, 255, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(127, 197, 255, 0.05) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.7), transparent 92%);
}

.screen-bg-glow {
  filter: blur(110px);
  opacity: 0.65;
}

.screen-bg-glow-left {
  top: -12%;
  left: -6%;
  width: 30vw;
  height: 30vw;
  background: rgba(66, 177, 255, 0.18);
}

.screen-bg-glow-right {
  top: 8%;
  right: -8%;
  width: 26vw;
  height: 26vw;
  background: rgba(0, 255, 187, 0.12);
}

.screen-header,
.summary-ribbon,
.dashboard-grid {
  position: relative;
  z-index: 1;
}

.screen-header {
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr) 380px;
  gap: 18px;
  align-items: center;
}

.header-block {
  min-height: 94px;
  padding: 18px 22px;
  border: 1px solid var(--panel-border);
  border-radius: 22px;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0.015)),
    var(--panel-bg);
  backdrop-filter: blur(16px);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.05),
    0 18px 38px rgba(1, 10, 22, 0.34);
}

.header-meta {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
}

.refresh-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 6px;
  color: rgba(208, 233, 255, 0.72);
  font-size: 12px;
  letter-spacing: 0.08em;
}

.refresh-badge.active .badge-dot {
  animation: pulse-dot 1.4s infinite;
}

.badge-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #52ffb8;
  box-shadow: 0 0 12px rgba(82, 255, 184, 0.6);
}

.meta-label,
.time-label,
.title-sub,
.panel-header p,
.summary-label {
  color: var(--text-sub);
}

.meta-label,
.time-label,
.summary-label {
  font-size: 12px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.meta-value {
  font-size: 24px;
  font-weight: 700;
  color: #f7fbff;
}

.meta-sub {
  font-size: 13px;
  color: rgba(184, 221, 248, 0.82);
}

.header-title {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  overflow: hidden;
}

.title-mark {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 320px;
  height: 320px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(71, 191, 255, 0.18) 0%, transparent 60%);
  transform: translate(-50%, -50%);
}

.title-main {
  position: relative;
  font-size: 42px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-shadow: 0 0 20px rgba(99, 214, 255, 0.28);
}

.title-sub {
  position: relative;
  font-size: 12px;
  letter-spacing: 0.28em;
  text-transform: uppercase;
}

.header-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.action-row {
  display: flex;
  gap: 10px;
}

.action-btn {
  height: 38px;
  padding: 0 14px;
  border-radius: 12px;
  border: 1px solid rgba(99, 214, 255, 0.24);
  background: rgba(7, 24, 43, 0.76);
  color: #dff4ff;
  cursor: pointer;
  transition: 0.2s ease;
}

.action-btn:hover {
  border-color: rgba(99, 214, 255, 0.5);
  transform: translateY(-1px);
}

.action-btn-strong {
  background: linear-gradient(90deg, rgba(99, 214, 255, 0.18), rgba(82, 255, 184, 0.14));
}

.time-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.time-value {
  font-size: 18px;
  font-weight: 700;
  color: #f5fbff;
}

.area-select {
  width: 100%;
}

.summary-ribbon {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 14px;
  margin-top: 18px;
}

.summary-item {
  padding: 14px 16px;
  border: 1px solid rgba(110, 192, 255, 0.16);
  border-radius: 18px;
  background: rgba(7, 24, 43, 0.68);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.02);
  transition: border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease;
}

.summary-item.is-alert {
  border-color: rgba(255, 126, 126, 0.42);
  box-shadow: 0 0 22px rgba(255, 126, 126, 0.14);
  animation: alert-pulse 1.8s infinite;
}

.summary-value {
  display: block;
  margin-top: 8px;
  font-size: 22px;
  font-weight: 700;
  color: #f5fbff;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  grid-auto-rows: minmax(220px, auto);
  gap: 18px;
  margin-top: 18px;
}

.panel {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 16px;
  border-radius: 24px;
  border: 1px solid var(--panel-border);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.03), rgba(255, 255, 255, 0.015)),
    var(--panel-bg);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.05),
    inset 0 0 30px rgba(99, 214, 255, 0.03),
    0 18px 40px rgba(1, 10, 22, 0.32);
  overflow: hidden;
}

.panel::before {
  content: '';
  position: absolute;
  top: 0;
  left: 18px;
  right: 18px;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(111, 209, 255, 0.7), transparent);
}

.panel::after {
  content: '';
  position: absolute;
  top: 16px;
  right: 16px;
  width: 92px;
  height: 92px;
  border-radius: 50%;
  background: radial-gradient(circle, var(--panel-highlight) 0%, transparent 70%);
  filter: blur(10px);
}

.panel-alert {
  border-color: rgba(255, 126, 126, 0.35);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.05),
    inset 0 0 32px rgba(255, 108, 108, 0.04),
    0 0 26px rgba(255, 126, 126, 0.12),
    0 18px 40px rgba(1, 10, 22, 0.32);
}

.panel-header {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.panel-header h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #f3fbff;
}

.panel-header p {
  margin: 6px 0 0;
  font-size: 12px;
}

.panel-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 86px;
  height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  background: rgba(95, 205, 255, 0.1);
  border: 1px solid rgba(95, 205, 255, 0.24);
  color: var(--accent);
  font-size: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.panel-body {
  position: relative;
  z-index: 1;
  flex: 1;
  min-height: 0;
  padding: 14px;
  border-radius: 18px;
  background: linear-gradient(180deg, rgba(5, 18, 33, 0.78), rgba(7, 28, 50, 0.55));
  border: 1px solid rgba(94, 184, 255, 0.08);
  overflow: hidden;
}

.panel-indicators {
  grid-column: 1 / 9;
  min-height: 320px;
}

.panel-health {
  grid-column: 9 / 13;
  min-height: 320px;
}

.panel-rate {
  grid-column: 1 / 5;
  min-height: 320px;
}

.panel-performance {
  grid-column: 5 / 9;
  min-height: 320px;
}

.panel-topten {
  grid-column: 9 / 13;
  min-height: 320px;
}

.panel-records {
  grid-column: 1 / 9;
  min-height: 320px;
}

.panel-priority {
  grid-column: 9 / 13;
  min-height: 320px;
}

.screen-page :deep(.el-select__wrapper) {
  min-height: 48px;
  background: rgba(6, 22, 39, 0.82);
  border-radius: 14px;
  border: 1px solid rgba(96, 189, 255, 0.2);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.02);
}

.screen-page :deep(.el-select__placeholder),
.screen-page :deep(.el-select__selected-item),
.screen-page :deep(.el-input__inner),
.screen-page :deep(.el-tree-node__label) {
  color: #eaf8ff;
}

:global(body.screen-board-mode) {
  margin: 0;
  overflow: auto;
  background: #020814;
}

.screen-viewport::-webkit-scrollbar,
:global(body.screen-board-mode::-webkit-scrollbar) {
  width: 10px;
  height: 10px;
}

.screen-viewport::-webkit-scrollbar-thumb,
:global(body.screen-board-mode::-webkit-scrollbar-thumb) {
  background: rgba(99, 214, 255, 0.35);
  border-radius: 999px;
}

.screen-viewport::-webkit-scrollbar-track,
:global(body.screen-board-mode::-webkit-scrollbar-track) {
  background: rgba(255, 255, 255, 0.04);
}

@keyframes pulse-dot {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.4); opacity: 0.6; }
}

@keyframes alert-pulse {
  0%, 100% { box-shadow: 0 0 18px rgba(255, 126, 126, 0.08); }
  50% { box-shadow: 0 0 28px rgba(255, 126, 126, 0.18); }
}
</style>
