<template>
  <div class="data-details-view">
    <div class="page-title">
      <h2>数据点详情</h2>
      <p>查看数据点的基础信息、统计指标和相关配置。</p>
    </div>

    <div class="toolbar">
      <el-select
        v-model="selectedDataPointId"
        placeholder="选择数据点"
        style="width: 320px"
      >
        <el-option
          v-for="option in dataPointOptions"
          :key="option.value"
          :label="option.label"
          :value="option.value"
        />
      </el-select>

      <el-button type="primary" @click="loadDataPointDetails">刷新数据</el-button>
      <el-button type="info" @click="toggleFullScreen">
        {{ isFullScreen ? '退出全屏' : '全屏查看' }}
      </el-button>
    </div>

    <div class="details-card">
      <div class="card-header">
        <h3>基础信息</h3>
        <el-button size="small" type="primary" @click="editDataPoint">编辑</el-button>
      </div>
      <div class="card-content">
        <el-descriptions :column="3" border>
          <el-descriptions-item label="数据点名称">{{ dataPointDetails.name }}</el-descriptions-item>
          <el-descriptions-item label="分类">{{ dataPointDetails.category }}</el-descriptions-item>
          <el-descriptions-item label="当前值">
            {{ dataPointDetails.value }} {{ dataPointDetails.unit }}
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="dataPointDetails.status === 'normal' ? 'success' : 'warning'">
              {{ dataPointDetails.status === 'normal' ? '正常' : '异常' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="更新时间">{{ dataPointDetails.updateTime }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ dataPointDetails.createTime }}</el-descriptions-item>
          <el-descriptions-item label="描述" :span="3">
            {{ dataPointDetails.description }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </div>

    <div class="stats-cards">
      <el-card class="stat-card">
        <div class="stat-item">
          <div class="stat-label">平均值</div>
          <div class="stat-value">{{ stats.avg }} {{ dataPointDetails.unit }}</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-item">
          <div class="stat-label">最大值</div>
          <div class="stat-value">{{ stats.max }} {{ dataPointDetails.unit }}</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-item">
          <div class="stat-label">最小值</div>
          <div class="stat-value">{{ stats.min }} {{ dataPointDetails.unit }}</div>
        </div>
      </el-card>
      <el-card class="stat-card">
        <div class="stat-item">
          <div class="stat-label">标准差</div>
          <div class="stat-value">{{ stats.std }} {{ dataPointDetails.unit }}</div>
        </div>
      </el-card>
    </div>

    <div class="history-trend">
      <div class="card-header">
        <h3>历史趋势</h3>
        <div class="time-range-selector">
          <el-select v-model="timeRange" placeholder="选择时间范围" style="width: 160px">
            <el-option label="近 1 小时" value="1h" />
            <el-option label="近 24 小时" value="24h" />
            <el-option label="近 7 天" value="7d" />
            <el-option label="近 30 天" value="30d" />
          </el-select>
          <el-button type="primary" size="small" @click="exportHistoryData">查询数据</el-button>
        </div>
      </div>
      <div class="card-content">
        <ChartComponent :data-point="selectedDataPoint" :time-range="timeRange" :stats="stats" />
      </div>
    </div>

    <div class="related-configs">
      <div class="card-header">
        <h3>相关配置</h3>
        <el-button size="small" type="primary" @click="openConfigDialog">新增配置</el-button>
      </div>
      <div class="card-content">
        <el-table :data="relatedConfigs" style="width: 100%">
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="name" label="配置名称" />
          <el-table-column prop="type" label="配置类型" width="140">
            <template #default="scope">
              <el-tag :type="getTypeColor(scope.row.type)">
                {{ scope.row.type }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="value" label="配置值" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.status ? 'success' : 'danger'">
                {{ scope.row.status ? '启用' : '禁用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="160">
            <template #default="scope">
              <el-button size="small" type="primary" text @click="viewConfig(scope.row)">
                查看
              </el-button>
              <el-button size="small" type="success" text @click="editConfig(scope.row)">
                编辑
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <div class="action-buttons">
      <el-button type="primary" @click="editDataPoint">编辑数据点</el-button>
      <el-button type="success" @click="openConfigDialog">配置管理</el-button>
    </div>

    <el-dialog
      v-model="configDialogVisible"
      :title="isEditConfig ? '编辑配置' : '新增配置'"
      width="520px"
    >
      <el-form :model="configForm" label-width="100px">
        <el-form-item label="配置名称">
          <el-input v-model="configForm.name" placeholder="请输入配置名称" />
        </el-form-item>
        <el-form-item label="配置类型">
          <el-select v-model="configForm.type" placeholder="请选择配置类型">
            <el-option label="阈值设置" value="阈值设置" />
            <el-option label="采样频率" value="采样频率" />
            <el-option label="报警配置" value="报警配置" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="配置值">
          <el-input v-model="configForm.value" placeholder="请输入配置值" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="configForm.status" active-text="启用" inactive-text="禁用" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="configDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveConfig">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog v-model="viewConfigDialogVisible" title="查看配置" width="520px">
      <el-form :model="viewConfigForm" label-width="100px">
        <el-form-item label="配置名称">
          <el-input v-model="viewConfigForm.name" disabled />
        </el-form-item>
        <el-form-item label="配置类型">
          <el-input v-model="viewConfigForm.type" disabled />
        </el-form-item>
        <el-form-item label="配置值">
          <el-input v-model="viewConfigForm.value" disabled />
        </el-form-item>
        <el-form-item label="状态">
          <el-input :value="viewConfigForm.status ? '启用' : '禁用'" disabled />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="viewConfigDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog v-model="editDialogVisible" title="编辑数据点" width="620px">
      <div v-if="editData" class="data-point-edit">
        <el-form :model="editData" label-width="100px">
          <el-form-item label="数据点名称">
            <el-input v-model="editData.name" placeholder="请输入数据点名称" />
          </el-form-item>
          <el-form-item label="分类">
            <el-select v-model="editData.category" placeholder="请选择分类">
              <el-option label="温度" value="温度" />
              <el-option label="湿度" value="湿度" />
              <el-option label="压力" value="压力" />
              <el-option label="流量" value="流量" />
            </el-select>
          </el-form-item>
          <el-form-item label="当前值">
            <el-input v-model="editData.value" type="number" placeholder="请输入当前值" />
          </el-form-item>
          <el-form-item label="单位">
            <el-input v-model="editData.unit" placeholder="请输入单位" />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="editData.status" placeholder="请选择状态">
              <el-option label="正常" value="normal" />
              <el-option label="异常" value="warning" />
            </el-select>
          </el-form-item>
          <el-form-item label="描述">
            <el-input v-model="editData.description" type="textarea" :rows="4" placeholder="请输入描述" />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveEdit">保存修改</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import ChartComponent from './chart.vue'
import { mockDataPoints, type DataPoint, type Stats } from '@/mock/dataPoints'

type RelatedConfig = {
  id: number
  name: string
  type: string
  value: string
  status: boolean
}

const selectedDataPointId = ref('1')
const timeRange = ref('24h')
const isFullScreen = ref(false)

const loadDataFromLocalStorage = (): DataPoint[] => {
  try {
    const savedData = localStorage.getItem('dataPoints')
    return savedData ? JSON.parse(savedData) : mockDataPoints
  } catch (error) {
    console.error('Error loading data from localStorage:', error)
    return mockDataPoints
  }
}

const loadRelatedConfigsFromLocalStorage = (): RelatedConfig[] => {
  try {
    const savedConfigs = localStorage.getItem('relatedConfigs')
    if (savedConfigs) return JSON.parse(savedConfigs)
  } catch (error) {
    console.error('Error loading related configs from localStorage:', error)
  }

  return [
    { id: 1, name: '温度阈值设置', type: '阈值设置', value: '20-30', status: true },
    { id: 2, name: '温度采样频率', type: '采样频率', value: '3000', status: true },
    { id: 3, name: '温度报警配置', type: '报警配置', value: '28', status: true },
  ]
}

const dataPoints = ref<DataPoint[]>(loadDataFromLocalStorage())

const dataPointOptions = computed(() =>
  dataPoints.value.map((item) => ({
    label: item.name,
    value: item.id.toString(),
  })),
)

const selectedDataPoint = computed(() => {
  return (
    dataPoints.value.find((item) => item.id.toString() === selectedDataPointId.value) ??
    dataPoints.value[0]
  )
})

const dataPointDetails = ref<DataPoint>(selectedDataPoint.value)
const stats = ref<Stats>({ timeRange: '24h', avg: 0, max: 0, min: 0, std: 0 })
const relatedConfigs = ref<RelatedConfig[]>(loadRelatedConfigsFromLocalStorage())

const configDialogVisible = ref(false)
const isEditConfig = ref(false)
const configForm = ref<RelatedConfig>({ id: 0, name: '', type: '阈值设置', value: '', status: true })

const viewConfigDialogVisible = ref(false)
const viewConfigForm = ref<RelatedConfig>({ id: 0, name: '', type: '', value: '', status: true })

const editDialogVisible = ref(false)
const editData = ref<DataPoint | null>(null)

const saveDataToLocalStorage = () => {
  localStorage.setItem('dataPoints', JSON.stringify(dataPoints.value))
}

const saveRelatedConfigsToLocalStorage = () => {
  localStorage.setItem('relatedConfigs', JSON.stringify(relatedConfigs.value))
}

const updateStatsByTimeRange = () => {
  const current = selectedDataPoint.value
  if (!current) return

  const statsData = current.stats.find((item) => item.timeRange === timeRange.value) ?? current.stats[0]
  stats.value = statsData
}

const loadDataPointDetails = () => {
  dataPoints.value = loadDataFromLocalStorage()

  const current = selectedDataPoint.value
  if (!current) {
    ElMessage.warning('未找到该数据点')
    return
  }

  dataPointDetails.value = { ...current }
  updateStatsByTimeRange()
}

const exportHistoryData = () => {
  updateStatsByTimeRange()
  ElMessage.success('数据更新成功')
}

const getTypeColor = (type: string) => {
  const colorMap: Record<string, string> = {
    阈值设置: 'primary',
    采样频率: 'success',
    报警配置: 'warning',
    其他: 'info',
  }

  return colorMap[type] ?? 'info'
}

const viewConfig = (row: RelatedConfig) => {
  viewConfigForm.value = { ...row }
  viewConfigDialogVisible.value = true
}

const editConfig = (row: RelatedConfig) => {
  isEditConfig.value = true
  configForm.value = { ...row }
  configDialogVisible.value = true
}

const openConfigDialog = () => {
  isEditConfig.value = false
  configForm.value = { id: 0, name: '', type: '阈值设置', value: '', status: true }
  configDialogVisible.value = true
}

const saveConfig = () => {
  if (!configForm.value.name || !configForm.value.value) {
    ElMessage.error('请完整填写配置内容')
    return
  }

  if (isEditConfig.value) {
    const index = relatedConfigs.value.findIndex((item) => item.id === configForm.value.id)
    if (index !== -1) {
      relatedConfigs.value[index] = { ...configForm.value }
    }
  } else {
    relatedConfigs.value.push({
      ...configForm.value,
      id: Math.max(0, ...relatedConfigs.value.map((item) => item.id)) + 1,
    })
  }

  saveRelatedConfigsToLocalStorage()
  configDialogVisible.value = false
  ElMessage.success('保存成功')
}

const editDataPoint = () => {
  editData.value = { ...dataPointDetails.value }
  editDialogVisible.value = true
}

const saveEdit = () => {
  if (!editData.value) return

  const index = dataPoints.value.findIndex((item) => item.id === editData.value!.id)
  if (index !== -1) {
    dataPoints.value[index] = { ...editData.value }
    saveDataToLocalStorage()
    loadDataPointDetails()
    editDialogVisible.value = false
    ElMessage.success('修改成功')
  }
}

const toggleFullScreen = async () => {
  if (!document.fullscreenElement) {
    await document.documentElement.requestFullscreen()
    isFullScreen.value = true
    return
  }

  await document.exitFullscreen()
  isFullScreen.value = false
}

watch(selectedDataPointId, loadDataPointDetails)
watch(timeRange, updateStatsByTimeRange)

onMounted(() => {
  loadDataPointDetails()
})
</script>

<style scoped lang="scss">
.data-details-view {
  padding: 24px;
  background-color: var(--background-color);
  min-height: calc(100vh - 120px);
}

.page-title {
  margin-bottom: 24px;

  h2 {
    margin: 0 0 8px;
    color: var(--text-color);
    font-size: 22px;
  }

  p {
    margin: 0;
    color: var(--muted-text-color);
  }
}

.toolbar {
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.details-card,
.history-trend,
.related-configs {
  margin-bottom: 24px;
  background: var(--content-bg);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  overflow: hidden;
}

.card-header {
  padding: 16px 20px;
  background: var(--header-color);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;

  h3 {
    margin: 0;
    color: var(--text-color);
    font-size: 16px;
  }
}

.card-content {
  padding: 20px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-item {
  text-align: center;
}

.stat-label {
  color: var(--muted-text-color);
  margin-bottom: 8px;
}

.stat-value {
  color: var(--primary-color);
  font-size: 24px;
  font-weight: 700;
}

.time-range-selector,
.action-buttons,
.dialog-footer {
  display: flex;
  gap: 12px;
  align-items: center;
}

.action-buttons {
  flex-wrap: wrap;
}

.dialog-footer {
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .data-details-view {
    padding: 16px;
  }

  .toolbar,
  .time-range-selector,
  .action-buttons {
    flex-direction: column;
    align-items: stretch;
  }

  .stats-cards {
    grid-template-columns: 1fr;
  }
}
</style>
