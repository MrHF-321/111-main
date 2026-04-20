<template>
  <div class="home-page">
    <div class="bg-orb orb-left"></div>
    <div class="bg-orb orb-right"></div>
    <div class="bg-grid"></div>

    <section class="hero-section panel">
      <div class="hero-main">
        <div class="hero-badge">SMART MONITORING CENTER</div>
        <h1>首页总览</h1>
        <p>
          这里集中展示系统运行概况、报警处理状态、数据入口与关键操作，减少首页留白，让核心信息在进入系统后第一时间可见。
        </p>

        <div class="hero-actions">
          <el-button type="primary" class="hero-btn" @click="gotoData">
            <el-icon><DataLine /></el-icon>
            查看实时数据
          </el-button>
          <el-button class="hero-btn hero-btn-ghost" @click="gotoChart">
            <el-icon><PieChart /></el-icon>
            统计分析
          </el-button>
        </div>

        <div class="hero-metrics">
          <div class="hero-metric">
            <span class="metric-label">在线设备</span>
            <strong>1,245</strong>
            <small>较昨日 +26</small>
          </div>
          <div class="hero-metric">
            <span class="metric-label">今日告警</span>
            <strong>32</strong>
            <small>高优先级 6 条</small>
          </div>
          <div class="hero-metric">
            <span class="metric-label">平均响应时长</span>
            <strong>4.6 min</strong>
            <small>较上周下降 12%</small>
          </div>
        </div>
      </div>

      <div class="hero-side">
        <div class="hero-side-card">
          <span class="hero-side-label">系统可用率</span>
          <strong>98.7%</strong>
          <p>近 30 天运行稳定，数据链路正常。</p>
        </div>
        <div class="hero-side-card">
          <span class="hero-side-label">数据同步状态</span>
          <strong>2 分钟前</strong>
          <p>采集节点持续在线，当前未发现明显积压。</p>
        </div>
        <div class="hero-side-card highlight">
          <span class="hero-side-label">值班建议</span>
          <strong>优先检查高优先级告警</strong>
          <p>建议先处理温度与压力类未恢复告警。</p>
        </div>
      </div>
    </section>

    <section class="overview-section">
      <div class="overview-card panel">
        <div class="card-icon blue">
          <img :src="iconAnalysis" alt="" />
        </div>
        <div class="card-content">
          <div class="card-label">实时数据点</div>
          <div class="card-value">1,245</div>
          <div class="card-sub">采集链路稳定，刷新正常</div>
        </div>
      </div>

      <div class="overview-card panel">
        <div class="card-icon green">
          <img :src="iconWarning" alt="" />
        </div>
        <div class="card-content">
          <div class="card-label">当前告警</div>
          <div class="card-value">32</div>
          <div class="card-sub">处理中 18 条，待确认 4 条</div>
        </div>
      </div>

      <div class="overview-card panel">
        <div class="card-icon red">
          <img :src="iconOperation" alt="" />
        </div>
        <div class="card-content">
          <div class="card-label">系统可用率</div>
          <div class="card-value">98.7%</div>
          <div class="card-sub">连续 30 天维持高可用</div>
        </div>
      </div>

      <div class="overview-card panel">
        <div class="card-icon purple">
          <img :src="iconTime" alt="" />
        </div>
        <div class="card-content">
          <div class="card-label">稳定运行时长</div>
          <div class="card-value">24h</div>
          <div class="card-sub">今日未出现系统中断</div>
        </div>
      </div>
    </section>

    <section class="content-grid">
      <div class="left-column">
        <div class="panel quick-actions">
          <div class="section-head">
            <div>
              <h2>快捷操作</h2>
              <p>高频入口集中展示，减少页面空白并提升操作效率。</p>
            </div>
          </div>

          <div class="action-grid">
            <button class="action-tile primary" @click="gotoData">
              <el-icon><DataLine /></el-icon>
              <span>实时数据</span>
              <small>查看采集点与实时状态</small>
            </button>
            <button class="action-tile success" @click="gotoAlert">
              <el-icon><Warning /></el-icon>
              <span>报警列表</span>
              <small>处理当前待办告警</small>
            </button>
            <button class="action-tile info" @click="gotoChart">
              <el-icon><PieChart /></el-icon>
              <span>统计分析</span>
              <small>进入分析看板查看趋势</small>
            </button>
            <button class="action-tile warning" @click="gotoSetting">
              <el-icon><Setting /></el-icon>
              <span>指标总览</span>
              <small>查看绩效指标大屏</small>
            </button>
          </div>
        </div>

        <div class="panel recent-activities">
          <div class="section-head">
            <div>
              <h2>最近活动</h2>
              <p>系统事件、数据同步与告警处理记录。</p>
            </div>
          </div>

          <el-table :data="recentActivities" class="activity-table" style="width: 100%">
            <el-table-column prop="time" label="时间" width="180" />
            <el-table-column prop="type" label="类型" width="100" />
            <el-table-column prop="description" label="描述" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="scope.row.status === 'success' ? 'success' : 'warning'">
                  {{ scope.row.status === 'success' ? '成功' : '警告' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <div class="right-column">
        <div class="panel system-status">
          <div class="section-head">
            <div>
              <h2>系统状态</h2>
              <p>当前资源负载、带宽与运行健康度。</p>
            </div>
          </div>

          <div class="status-grid">
            <div class="status-item" v-for="item in systemStatusList" :key="item.label">
              <div class="status-row">
                <span class="status-label">{{ item.label }}</span>
                <span class="status-value">{{ item.value }}%</span>
              </div>
              <div class="status-bar">
                <div class="status-fill" :style="{ width: `${item.value}%` }"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="panel insight-panel">
          <div class="section-head">
            <div>
              <h2>运行洞察</h2>
              <p>将重点信息压缩到首页，避免右侧区域过空。</p>
            </div>
          </div>

          <div class="insight-list">
            <div class="insight-card">
              <span class="insight-title">告警趋势</span>
              <strong>较昨日下降 12%</strong>
              <p>当前告警数量处于可控范围，高频点位集中在温度与压力类设备。</p>
            </div>
            <div class="insight-card">
              <span class="insight-title">数据同步</span>
              <strong>最后同步于 2 分钟前</strong>
              <p>采集链路稳定，实时数据刷新正常，当前未发现明显延迟。</p>
            </div>
            <div class="insight-card">
              <span class="insight-title">操作建议</span>
              <strong>优先处理高优先级告警</strong>
              <p>建议先进入报警列表检查未恢复的高优先级设备告警。</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { DataLine, Warning, PieChart, Setting } from '@element-plus/icons-vue'

import iconAnalysis from '@/assets/images/data.svg'
import iconWarning from '@/assets/images/alert.svg'
import iconOperation from '@/assets/images/setting.svg'
import iconTime from '@/assets/images/time.svg'

const router = useRouter()

const recentActivities = [
  {
    time: '2026-04-17 14:30',
    type: '系统',
    description: '系统自动更新完成',
    status: 'success',
  },
  {
    time: '2026-04-17 12:15',
    type: '报警',
    description: '温度传感器出现异常波动',
    status: 'warning',
  },
  {
    time: '2026-04-17 10:45',
    type: '数据',
    description: '实时数据同步完成',
    status: 'success',
  },
  {
    time: '2026-04-17 09:20',
    type: '系统',
    description: '值班用户登录平台',
    status: 'success',
  },
  {
    time: '2026-04-16 18:00',
    type: '数据',
    description: '每日数据备份完成',
    status: 'success',
  },
]

const systemStatusList = computed(() => [
  { label: 'CPU 使用率', value: 45 },
  { label: '内存使用率', value: 62 },
  { label: '磁盘使用率', value: 38 },
  { label: '网络带宽', value: 25 },
])

const gotoAlert = () => {
  router.push('/alarmData/goAlarm')
}

const gotoData = () => {
  router.push('/realTimeData/detailsView')
}

const gotoChart = () => {
  router.push('/alarmStatisticalAnalysisScreen')
}

const gotoSetting = () => {
  router.push('/performanceIndexSummaryScreen')
}
</script>

<style scoped lang="scss">
.home-page {
  --home-panel-bg: linear-gradient(
    180deg,
    color-mix(in srgb, var(--content-bg-strong) 94%, white 6%),
    color-mix(in srgb, var(--content-bg) 96%, transparent 4%)
  );
  --home-panel-border: color-mix(in srgb, var(--border-color) 82%, white 18%);
  --home-title-color: var(--text-color);
  --home-text-color: var(--muted-text-color);
  --home-soft-text: color-mix(in srgb, var(--muted-text-color) 86%, white 14%);
  --home-card-soft-bg: color-mix(in srgb, var(--content-bg-strong) 92%, white 8%);
  --home-card-border: color-mix(in srgb, var(--border-color) 88%, white 12%);
  --home-strip-bg: color-mix(in srgb, var(--content-bg) 92%, white 8%);
  position: relative;
  min-height: 100%;
  padding: 12px 0 28px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow: hidden;
}

.bg-orb,
.bg-grid {
  position: absolute;
  pointer-events: none;
}

.bg-orb {
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.5;
}

.orb-left {
  top: -40px;
  left: -70px;
  width: 260px;
  height: 260px;
  background: rgba(64, 158, 255, 0.18);
}

.orb-right {
  top: 120px;
  right: -90px;
  width: 300px;
  height: 300px;
  background: rgba(103, 194, 58, 0.14);
}

.bg-grid {
  inset: 0;
  background-image:
    linear-gradient(rgba(80, 120, 180, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(80, 120, 180, 0.04) 1px, transparent 1px);
  background-size: 28px 28px;
  opacity: 0.45;
}

.panel {
  position: relative;
  z-index: 1;
  background: var(--home-panel-bg);
  border: 1px solid var(--home-panel-border);
  border-radius: 22px;
  box-shadow:
    var(--panel-shadow),
    inset 0 1px 0 color-mix(in srgb, var(--content-bg-strong) 68%, transparent 32%);
}

.hero-section {
  padding: 30px 32px;
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(320px, 0.85fr);
  gap: 24px;
  align-items: stretch;
  background:
    radial-gradient(circle at top right, rgba(64, 158, 255, 0.14), transparent 32%),
    linear-gradient(
      135deg,
      color-mix(in srgb, var(--content-bg-strong) 92%, white 8%) 0%,
      color-mix(in srgb, var(--content-bg) 90%, var(--background-color) 10%) 100%
    );
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  height: 28px;
  padding: 0 12px;
  border-radius: 999px;
  background: rgba(64, 158, 255, 0.1);
  color: #409eff;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.hero-main h1 {
  margin: 16px 0 10px;
  color: var(--home-title-color);
  font-size: 38px;
  line-height: 1.08;
}

.hero-main p {
  margin: 0;
  max-width: 680px;
  color: var(--home-text-color);
  font-size: 15px;
  line-height: 1.85;
}

.hero-actions {
  display: flex;
  gap: 14px;
  margin-top: 24px;
  flex-wrap: wrap;
}

.hero-btn {
  min-width: 160px;
  height: 46px;
  border-radius: 14px;
  font-size: 14px;
}

.hero-btn-ghost {
  background: color-mix(in srgb, var(--content-bg-strong) 88%, transparent 12%);
  border: 1px solid color-mix(in srgb, var(--primary-color) 28%, transparent 72%);
  color: #409eff;
}

.hero-metrics {
  margin-top: 24px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.hero-metric {
  padding: 18px;
  border-radius: 18px;
  background: color-mix(in srgb, var(--content-bg-strong) 74%, transparent 26%);
  border: 1px solid var(--home-card-border);
  backdrop-filter: blur(8px);
}

.metric-label {
  display: block;
  color: var(--home-soft-text);
  font-size: 13px;
}

.hero-metric strong {
  display: block;
  margin-top: 10px;
  color: var(--home-title-color);
  font-size: 26px;
}

.hero-metric small {
  display: block;
  margin-top: 6px;
  color: var(--home-soft-text);
  font-size: 12px;
}

.hero-side {
  display: grid;
  gap: 14px;
}

.hero-side-card {
  padding: 20px;
  border-radius: 18px;
  background: color-mix(in srgb, var(--content-bg-strong) 82%, transparent 18%);
  border: 1px solid var(--home-card-border);
}

.hero-side-card.highlight {
  background: linear-gradient(135deg, rgba(64, 158, 255, 0.1), rgba(103, 194, 58, 0.1));
}

.hero-side-label {
  display: block;
  color: var(--home-soft-text);
  font-size: 13px;
}

.hero-side-card strong {
  display: block;
  margin-top: 10px;
  color: var(--home-title-color);
  font-size: 24px;
  line-height: 1.35;
}

.hero-side-card p {
  margin: 8px 0 0;
  color: var(--home-text-color);
  font-size: 13px;
  line-height: 1.7;
}

.overview-section {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
}

.overview-card {
  padding: 22px;
  display: flex;
  align-items: center;
  gap: 18px;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.overview-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 16px 36px rgba(31, 54, 88, 0.12);
}

.card-icon {
  width: 62px;
  height: 62px;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.card-icon img {
  width: 30px;
  height: 30px;
}

.card-icon.blue {
  background: rgba(64, 158, 255, 0.12);
}

.card-icon.green {
  background: rgba(103, 194, 58, 0.12);
}

.card-icon.red {
  background: rgba(245, 108, 108, 0.12);
}

.card-icon.purple {
  background: rgba(144, 147, 153, 0.12);
}

.card-content {
  min-width: 0;
}

.card-label {
  color: var(--home-soft-text);
  font-size: 14px;
}

.card-value {
  margin-top: 6px;
  color: var(--home-title-color);
  font-size: 30px;
  font-weight: 700;
}

.card-sub {
  margin-top: 6px;
  color: var(--home-soft-text);
  font-size: 12px;
  line-height: 1.6;
}

.content-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(340px, 0.95fr);
  gap: 20px;
}

.left-column,
.right-column {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.quick-actions,
.system-status,
.recent-activities,
.insight-panel {
  padding: 24px;
}

.section-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 18px;
}

.section-head h2 {
  margin: 0;
  color: var(--home-title-color);
  font-size: 20px;
}

.section-head p {
  margin: 6px 0 0;
  color: var(--home-text-color);
  font-size: 13px;
  line-height: 1.6;
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.action-tile {
  padding: 20px 18px;
  border: none;
  border-radius: 18px;
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.action-tile:hover {
  transform: translateY(-3px);
  box-shadow: 0 14px 30px rgba(31, 54, 88, 0.14);
}

.action-tile .el-icon {
  font-size: 22px;
}

.action-tile span {
  font-size: 16px;
  font-weight: 700;
}

.action-tile small {
  font-size: 12px;
  line-height: 1.6;
  opacity: 0.88;
}

.action-tile.primary {
  background: linear-gradient(135deg, #409eff, #66b1ff);
  color: #fff;
}

.action-tile.success {
  background: linear-gradient(135deg, #67c23a, #95d475);
  color: #fff;
}

.action-tile.info {
  background: linear-gradient(135deg, #6f7df6, #8da2fb);
  color: #fff;
}

.action-tile.warning {
  background: linear-gradient(135deg, #e6a23c, #f3c76a);
  color: #fff;
}

.status-grid {
  display: grid;
  gap: 16px;
}

.status-item {
  padding: 16px;
  border-radius: 16px;
  background: var(--home-strip-bg);
  border: 1px solid var(--home-card-border);
}

.status-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.status-label {
  color: var(--home-text-color);
  font-size: 14px;
}

.status-value {
  color: var(--home-title-color);
  font-size: 15px;
  font-weight: 700;
}

.status-bar {
  height: 10px;
  background: color-mix(in srgb, var(--border-color) 70%, transparent 30%);
  border-radius: 999px;
  overflow: hidden;
}

.status-fill {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #409eff, #67c23a);
}

.activity-table {
  border-radius: 16px;
  overflow: hidden;
}

.insight-list {
  display: grid;
  gap: 14px;
}

.insight-card {
  padding: 18px;
  border-radius: 16px;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--content-bg-strong) 96%, white 4%),
    color-mix(in srgb, var(--content-bg) 94%, var(--background-color) 6%)
  );
  border: 1px solid var(--home-card-border);
}

.insight-title {
  display: block;
  margin-bottom: 8px;
  color: var(--home-soft-text);
  font-size: 12px;
}

.insight-card strong {
  display: block;
  color: var(--home-title-color);
  font-size: 18px;
}

.insight-card p {
  margin: 8px 0 0;
  color: var(--home-text-color);
  font-size: 13px;
  line-height: 1.7;
}

.activity-table {
  :deep(.el-table),
  :deep(.el-table__inner-wrapper),
  :deep(.el-table tr),
  :deep(.el-table td.el-table__cell) {
    background: transparent;
    color: var(--home-title-color);
  }

  :deep(.el-table th.el-table__cell) {
    background: color-mix(in srgb, var(--table-header-bg) 88%, transparent 12%);
    color: var(--home-text-color);
  }

  :deep(.el-table__body tr:hover > td.el-table__cell) {
    background: color-mix(in srgb, var(--content-bg) 88%, transparent 12%);
  }
}

@media (max-width: 1200px) {
  .hero-section,
  .content-grid {
    grid-template-columns: 1fr;
  }

  .overview-section {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .overview-section,
  .action-grid,
  .hero-metrics {
    grid-template-columns: 1fr;
  }

  .hero-section,
  .quick-actions,
  .system-status,
  .recent-activities,
  .insight-panel {
    padding: 18px;
  }

  .hero-main h1 {
    font-size: 30px;
  }
}
</style>
