<template>
  <div class="history-alarm-page">
    <div class="page-header">
      <div>
        <h2>历史报警</h2>
        <p>查看历史报警记录，支持按区域、等级和时间范围查询，并快速统计处理情况。</p>
      </div>
      <div class="header-actions">
        <el-button @click="resetFilters">重置筛选</el-button>
        <el-button type="success" @click="exportAlarms">导出数据</el-button>
        <el-button type="primary" @click="statisticsDialogVisible = true">统计分析</el-button>
      </div>
    </div>

    <div class="stats-grid">
      <el-card v-for="item in summaryCards" :key="item.label" shadow="hover" class="stat-card">
        <div class="stat-label">{{ item.label }}</div>
        <div class="stat-value" :class="item.className">{{ item.value }}</div>
      </el-card>
    </div>

    <el-card class="filter-card" shadow="never">
      <div class="filter-bar">
        <el-input v-model="searchQuery" placeholder="搜索报警名称、位号或处理人" clearable>
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>

        <el-select v-model="areaFilter" placeholder="选择区域">
          <el-option label="全部区域" value="all" />
          <el-option v-for="item in areaOptions" :key="item" :label="item" :value="item" />
        </el-select>

        <el-select v-model="levelFilter" placeholder="报警等级">
          <el-option label="全部等级" value="all" />
          <el-option label="紧急" value="emergency" />
          <el-option label="严重" value="serious" />
          <el-option label="一般" value="warning" />
          <el-option label="提示" value="notice" />
        </el-select>

        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
        />

        <el-button type="primary" @click="currentPage = 1">查询</el-button>
      </div>
    </el-card>

    <el-card shadow="never">
      <el-table :data="pagedAlarms" stripe>
        <el-table-column prop="id" label="编号" width="90" />
        <el-table-column prop="name" label="报警名称" min-width="180" />
        <el-table-column prop="area" label="区域" width="120" />
        <el-table-column prop="dataPointName" label="数据点" min-width="160" />
        <el-table-column prop="value" label="触发值" width="110" />
        <el-table-column prop="threshold" label="阈值" width="120" />
        <el-table-column prop="level" label="等级" width="100">
          <template #default="{ row }">
            <el-tag :type="levelTagType[row.level]">{{ levelText[row.level] }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="触发时间" width="180" />
        <el-table-column prop="processTime" label="处理时间" width="180" />
        <el-table-column prop="processor" label="处理人" width="110" />
        <el-table-column prop="durationText" label="处理耗时" width="110" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button text type="primary" @click="viewAlarm(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :page-sizes="[5, 10, 20, 50]"
          :total="filteredAlarms.length"
        />
      </div>
    </el-card>

    <el-dialog v-model="detailDialogVisible" title="历史报警详情" width="640px">
      <el-descriptions v-if="currentAlarm" :column="2" border>
        <el-descriptions-item label="编号">{{ currentAlarm.id }}</el-descriptions-item>
        <el-descriptions-item label="报警名称">{{ currentAlarm.name }}</el-descriptions-item>
        <el-descriptions-item label="区域">{{ currentAlarm.area }}</el-descriptions-item>
        <el-descriptions-item label="数据点">{{ currentAlarm.dataPointName }}</el-descriptions-item>
        <el-descriptions-item label="触发值">{{ currentAlarm.value }}</el-descriptions-item>
        <el-descriptions-item label="阈值">{{ currentAlarm.threshold }}</el-descriptions-item>
        <el-descriptions-item label="报警等级">{{ levelText[currentAlarm.level] }}</el-descriptions-item>
        <el-descriptions-item label="处理人">{{ currentAlarm.processor }}</el-descriptions-item>
        <el-descriptions-item label="触发时间">{{ currentAlarm.createTime }}</el-descriptions-item>
        <el-descriptions-item label="处理时间">{{ currentAlarm.processTime }}</el-descriptions-item>
        <el-descriptions-item label="处理耗时">{{ currentAlarm.durationText }}</el-descriptions-item>
        <el-descriptions-item label="处置结果">{{ currentAlarm.result }}</el-descriptions-item>
        <el-descriptions-item label="事件说明" :span="2">{{ currentAlarm.description }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <el-dialog v-model="statisticsDialogVisible" title="历史报警统计分析" width="720px">
      <div class="statistics-grid">
        <el-card shadow="never" class="statistics-card">
          <template #header>
            <span>等级分布</span>
          </template>
          <div class="statistics-row">
            <span>紧急报警</span>
            <strong>{{ levelSummary.emergency }}</strong>
          </div>
          <div class="statistics-row">
            <span>严重报警</span>
            <strong>{{ levelSummary.serious }}</strong>
          </div>
          <div class="statistics-row">
            <span>一般报警</span>
            <strong>{{ levelSummary.warning }}</strong>
          </div>
          <div class="statistics-row">
            <span>提示报警</span>
            <strong>{{ levelSummary.notice }}</strong>
          </div>
        </el-card>

        <el-card shadow="never" class="statistics-card">
          <template #header>
            <span>处理分析</span>
          </template>
          <div class="statistics-row">
            <span>总报警数</span>
            <strong>{{ filteredAlarms.length }}</strong>
          </div>
          <div class="statistics-row">
            <span>平均处理时长</span>
            <strong>{{ avgProcessMinutes }} 分钟</strong>
          </div>
          <div class="statistics-row">
            <span>生产车间占比</span>
            <strong>{{ workshopRatio }}</strong>
          </div>
          <div class="statistics-row">
            <span>最近一条处理时间</span>
            <strong>{{ latestProcessTime }}</strong>
          </div>
        </el-card>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'

type AlarmLevel = 'emergency' | 'serious' | 'warning' | 'notice'

interface HistoryAlarmItem {
  id: string
  name: string
  area: string
  dataPointName: string
  value: string
  threshold: string
  level: AlarmLevel
  createTime: string
  processTime: string
  processor: string
  durationMinutes: number
  durationText: string
  result: string
  description: string
}

const storageKey = 'historyAlarms'
const seedAlarms: HistoryAlarmItem[] = [
  {
    id: 'HIS-1001',
    name: '反应釜高温越限',
    area: '生产车间',
    dataPointName: 'TIC-101',
    value: '92.4°C',
    threshold: '>85°C',
    level: 'emergency',
    createTime: '2026-04-16 08:15:00',
    processTime: '2026-04-16 08:24:00',
    processor: '张磊',
    durationMinutes: 9,
    durationText: '9 分钟',
    result: '联动排风并人工确认恢复',
    description: '反应釜夹套温度持续升高，现场执行降温处理。',
  },
  {
    id: 'HIS-1002',
    name: '仓储湿度偏高',
    area: '仓储区域',
    dataPointName: 'HUM-203',
    value: '78%',
    threshold: '>75%',
    level: 'serious',
    createTime: '2026-04-15 21:40:00',
    processTime: '2026-04-15 21:52:00',
    processor: '刘洋',
    durationMinutes: 12,
    durationText: '12 分钟',
    result: '启动除湿机并恢复正常',
    description: '仓储区域夜间湿度波动较大，系统触发湿度异常报警。',
  },
  {
    id: 'HIS-1003',
    name: '空压母管低压',
    area: '动力区域',
    dataPointName: 'PIC-302',
    value: '0.51MPa',
    threshold: '<0.55MPa',
    level: 'warning',
    createTime: '2026-04-15 14:10:00',
    processTime: '2026-04-15 14:18:00',
    processor: '王洁',
    durationMinutes: 8,
    durationText: '8 分钟',
    result: '切换备用机组后恢复',
    description: '空压站母管压力瞬降，触发备用机联动。',
  },
  {
    id: 'HIS-1004',
    name: '办公区烟感误触发',
    area: '办公区域',
    dataPointName: 'FAS-018',
    value: '触发',
    threshold: '烟感告警',
    level: 'notice',
    createTime: '2026-04-14 11:06:00',
    processTime: '2026-04-14 11:10:00',
    processor: '赵敏',
    durationMinutes: 4,
    durationText: '4 分钟',
    result: '现场排查为误报',
    description: '办公区域烟感设备短时抖动触发。',
  },
  {
    id: 'HIS-1005',
    name: '冷却水流量不足',
    area: '生产车间',
    dataPointName: 'FIC-118',
    value: '6.2m3/h',
    threshold: '<8m3/h',
    level: 'serious',
    createTime: '2026-04-13 17:22:00',
    processTime: '2026-04-13 17:37:00',
    processor: '周凯',
    durationMinutes: 15,
    durationText: '15 分钟',
    result: '清理过滤器后恢复',
    description: '循环水过滤器堵塞导致流量不足。',
  },
]

const isValidHistoryAlarm = (item: unknown): item is HistoryAlarmItem => {
  if (!item || typeof item !== 'object') return false

  const record = item as Record<string, unknown>
  return (
    typeof record.id === 'string' &&
    typeof record.name === 'string' &&
    typeof record.area === 'string' &&
    typeof record.dataPointName === 'string' &&
    typeof record.value === 'string' &&
    typeof record.threshold === 'string' &&
    typeof record.level === 'string' &&
    typeof record.createTime === 'string' &&
    typeof record.processTime === 'string' &&
    typeof record.processor === 'string' &&
    typeof record.durationText === 'string' &&
    typeof record.result === 'string' &&
    typeof record.description === 'string'
  )
}

const loadAlarms = () => {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return seedAlarms

    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      localStorage.removeItem(storageKey)
      return seedAlarms
    }

    const normalized = parsed
      .filter(isValidHistoryAlarm)
      .map((item) => {
        const durationMinutes = Number((item as Record<string, unknown>).durationMinutes)
        return {
          ...item,
          durationMinutes: Number.isFinite(durationMinutes) ? durationMinutes : 0,
        }
      })

    return normalized.length ? normalized : seedAlarms
  } catch {
    return seedAlarms
  }
}

const alarms = ref<HistoryAlarmItem[]>(loadAlarms())
const searchQuery = ref('')
const areaFilter = ref('all')
const levelFilter = ref<'all' | AlarmLevel>('all')
const dateRange = ref<string[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const detailDialogVisible = ref(false)
const statisticsDialogVisible = ref(false)
const currentAlarm = ref<HistoryAlarmItem | null>(null)

const areaOptions = ['生产车间', '仓储区域', '动力区域', '办公区域']

const levelText: Record<AlarmLevel, string> = {
  emergency: '紧急',
  serious: '严重',
  warning: '一般',
  notice: '提示',
}

const levelTagType: Record<AlarmLevel, 'danger' | 'warning' | 'info' | 'success'> = {
  emergency: 'danger',
  serious: 'warning',
  warning: 'info',
  notice: 'success',
}

const filteredAlarms = computed(() =>
  alarms.value.filter((item) => {
    const keyword = searchQuery.value.trim().toLowerCase()
    const matchKeyword =
      !keyword || [item.name, item.dataPointName, item.processor].some((field) => field.toLowerCase().includes(keyword))
    const matchArea = areaFilter.value === 'all' || item.area === areaFilter.value
    const matchLevel = levelFilter.value === 'all' || item.level === levelFilter.value
    const hasDateRange = dateRange.value.length === 2
    const startDate = hasDateRange ? dateRange.value[0] ?? '' : ''
    const endDate = hasDateRange ? dateRange.value[1] ?? '' : ''
    const matchDate =
      !hasDateRange || (item.createTime.slice(0, 10) >= startDate && item.createTime.slice(0, 10) <= endDate)

    return matchKeyword && matchArea && matchLevel && matchDate
  }),
)

const pagedAlarms = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredAlarms.value.slice(start, start + pageSize.value)
})

const levelSummary = computed(() => ({
  emergency: filteredAlarms.value.filter((item) => item.level === 'emergency').length,
  serious: filteredAlarms.value.filter((item) => item.level === 'serious').length,
  warning: filteredAlarms.value.filter((item) => item.level === 'warning').length,
  notice: filteredAlarms.value.filter((item) => item.level === 'notice').length,
}))

const avgProcessMinutes = computed(() => {
  if (!filteredAlarms.value.length) return 0
  const total = filteredAlarms.value.reduce((sum, item) => sum + (Number(item.durationMinutes) || 0), 0)
  return Math.round(total / filteredAlarms.value.length)
})

const workshopRatio = computed(() => {
  if (!filteredAlarms.value.length) return '0%'
  const count = filteredAlarms.value.filter((item) => item.area === '生产车间').length
  return `${Math.round((count / filteredAlarms.value.length) * 100)}%`
})

const latestProcessTime = computed(() => filteredAlarms.value[0]?.processTime || '-')

const summaryCards = computed(() => [
  { label: '总报警数', value: filteredAlarms.value.length, className: 'total' },
  { label: '紧急报警', value: levelSummary.value.emergency, className: 'emergency' },
  { label: '严重报警', value: levelSummary.value.serious, className: 'serious' },
  { label: '平均处理时长', value: `${avgProcessMinutes.value} 分钟`, className: 'average' },
])

const resetFilters = () => {
  searchQuery.value = ''
  areaFilter.value = 'all'
  levelFilter.value = 'all'
  dateRange.value = []
  currentPage.value = 1
}

const viewAlarm = (row: HistoryAlarmItem) => {
  currentAlarm.value = row
  detailDialogVisible.value = true
}

const exportAlarms = () => {
  const header = ['编号', '报警名称', '区域', '数据点', '触发值', '阈值', '等级', '触发时间', '处理时间', '处理人', '处理耗时', '处置结果']
  const rows = filteredAlarms.value.map((item) =>
    [
      item.id,
      item.name,
      item.area,
      item.dataPointName,
      item.value,
      item.threshold,
      levelText[item.level],
      item.createTime,
      item.processTime,
      item.processor,
      item.durationText,
      item.result,
    ].join(','),
  )

  const csv = ['\uFEFF' + header.join(','), ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `history-alarm-${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  URL.revokeObjectURL(url)
  ElMessage.success('历史报警数据已导出')
}
</script>

<style scoped lang="scss">
.history-alarm-page { min-height: calc(100vh - 120px); padding: 24px; background: var(--background-color); }
.page-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; margin-bottom: 20px;
  h2 { margin: 0 0 8px; font-size: 28px; color: var(--text-color); }
  p { margin: 0; color: var(--el-text-color-secondary); }
}
.header-actions { display: flex; gap: 12px; flex-wrap: wrap; }
.stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin-bottom: 20px; }
.stat-card { border-radius: 16px;
  .stat-label { font-size: 14px; color: var(--el-text-color-secondary); }
  .stat-value { margin-top: 10px; font-size: 30px; font-weight: 700; color: var(--text-color); }
  .emergency { color: #f56c6c; }
  .serious { color: #e6a23c; }
  .average { color: #409eff; }
}
.filter-card { margin-bottom: 20px; border-radius: 16px; }
.filter-bar { display: grid; grid-template-columns: 2fr repeat(3, minmax(180px, 1fr)) auto; gap: 12px; align-items: center; }
.pagination-wrap { display: flex; justify-content: flex-end; margin-top: 16px; }
.statistics-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.statistics-card { border-radius: 14px; }
.statistics-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid var(--border-color);
  &:last-child { border-bottom: none; }
  span { color: var(--el-text-color-secondary); }
  strong { color: var(--text-color); }
}
@media (max-width: 1200px) { .filter-bar { grid-template-columns: repeat(2, minmax(220px, 1fr)); } }
@media (max-width: 768px) {
  .history-alarm-page { padding: 16px; }
  .page-header { flex-direction: column; }
  .filter-bar, .statistics-grid { grid-template-columns: 1fr; }
}
</style>
