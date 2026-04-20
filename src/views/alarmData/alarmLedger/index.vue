<template>
  <div class="alarm-ledger">
    <div class="page-title">
      <h2>报警台账</h2>
      <p>支持搜索、打印和查看报警记录。admin 可新增报警，user 仅可查看数据。</p>
    </div>

    <el-alert
      v-if="!isAdmin"
      class="role-alert"
      type="info"
      :closable="false"
      show-icon
      title="当前登录角色为 user，仅可查看数据，不能新增或修改报警。"
    />

    <div class="stats-cards">
      <el-card v-for="item in summaryCards" :key="item.label" class="stat-card">
        <div class="stat-item">
          <div class="stat-label">{{ item.label }}</div>
          <div class="stat-value">{{ item.value }}</div>
        </div>
      </el-card>
    </div>

    <div class="toolbar">
      <div class="search-filter">
        <el-input v-model="searchQuery" placeholder="搜索报警名称、设备名称或描述" clearable style="width: 320px" />
        <el-select v-model="levelFilter" placeholder="报警级别" style="width: 140px">
          <el-option label="全部" value="all" />
          <el-option label="紧急" value="emergency" />
          <el-option label="严重" value="serious" />
          <el-option label="警告" value="warning" />
          <el-option label="提示" value="notice" />
        </el-select>
        <el-select v-model="statusFilter" placeholder="报警状态" style="width: 140px">
          <el-option label="全部" value="all" />
          <el-option label="未确认" value="unconfirmed" />
          <el-option label="已确认" value="confirmed" />
          <el-option label="已处理" value="processed" />
        </el-select>
        <el-button type="primary" @click="searchRecords">搜索</el-button>
      </div>

      <div class="action-buttons">
        <el-button @click="refreshData">刷新</el-button>
        <el-button @click="printLedger">打印</el-button>
        <el-button v-if="isAdmin" type="primary" @click="openCreateDialog">新增报警</el-button>
      </div>
    </div>

    <div class="time-range-selector">
      <el-radio-group v-model="timeRange" size="small">
        <el-radio-button label="7d">近 7 天</el-radio-button>
        <el-radio-button label="30d">近 30 天</el-radio-button>
        <el-radio-button label="90d">近 90 天</el-radio-button>
        <el-radio-button label="1y">近 1 年</el-radio-button>
      </el-radio-group>
    </div>

    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>报警记录</span>
        </div>
      </template>
      <el-table :data="alarmRecords" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="deviceName" label="设备名称" width="180" />
        <el-table-column prop="name" label="报警名称" width="180" />
        <el-table-column prop="level" label="报警级别" width="120">
          <template #default="{ row }">
            <el-tag :type="getLevelColor(row.level)">{{ getLevelText(row.level) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="报警时间" width="180" />
        <el-table-column prop="status" label="处理状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusColor(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="value" label="当前值" width="120" />
        <el-table-column prop="description" label="描述" />
      </el-table>
    </el-card>

    <el-dialog v-model="createDialogVisible" title="新增报警" width="560px">
      <el-form :model="createForm" label-width="100px">
        <el-form-item label="报警名称">
          <el-input v-model="createForm.name" placeholder="请输入报警名称" />
        </el-form-item>
        <el-form-item label="设备名称">
          <el-input v-model="createForm.deviceName" placeholder="请输入设备名称" />
        </el-form-item>
        <el-form-item label="数据点">
          <el-input v-model="createForm.dataPointName" placeholder="请输入数据点名称" />
        </el-form-item>
        <el-form-item label="当前值">
          <el-input v-model="createForm.value" placeholder="请输入当前值" />
        </el-form-item>
        <el-form-item label="报警级别">
          <el-select v-model="createForm.level" placeholder="请选择报警级别">
            <el-option label="紧急" value="emergency" />
            <el-option label="严重" value="serious" />
            <el-option label="警告" value="warning" />
            <el-option label="提示" value="notice" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="createForm.description" type="textarea" :rows="4" placeholder="请输入报警描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitCreate">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { ElMessage } from 'element-plus'
import {
  useRealTimeAlarmStore,
  type RealTimeAlarmLevel,
  type RealTimeAlarmStatus,
} from '@/stores/realTimeAlarm'
import { useAuthStore } from '@/stores/auth'

const alarmStore = useRealTimeAlarmStore()
const authStore = useAuthStore()
const { records, stats } = storeToRefs(alarmStore)

const isAdmin = computed(() => authStore.isAdmin)
const timeRange = ref('30d')
const searchQuery = ref('')
const levelFilter = ref<'all' | RealTimeAlarmLevel>('all')
const statusFilter = ref<'all' | RealTimeAlarmStatus>('all')
const createDialogVisible = ref(false)
const createForm = reactive({
  name: '',
  dataPointName: '',
  deviceName: '',
  value: '',
  level: 'warning' as RealTimeAlarmLevel,
  description: '',
})

const summaryCards = computed(() => [
  { label: '累计报警总数', value: stats.value.total },
  { label: '紧急报警', value: stats.value.emergency },
  { label: '严重报警', value: stats.value.serious },
  { label: '平均处理时长', value: `${stats.value.avgProcessTime} 分钟` },
])

const alarmRecords = computed(() => {
  let result = [...records.value]
  if (levelFilter.value !== 'all') result = result.filter((item) => item.level === levelFilter.value)
  if (statusFilter.value !== 'all') result = result.filter((item) => item.status === statusFilter.value)
  if (searchQuery.value) {
    const keyword = searchQuery.value.toLowerCase()
    result = result.filter((item) =>
      [item.name, item.deviceName, item.description].some((field) => field.toLowerCase().includes(keyword)),
    )
  }
  return result
})

const getLevelColor = (level: RealTimeAlarmLevel) =>
  ({ emergency: 'danger', serious: 'warning', warning: 'primary', notice: 'info' })[level]
const getLevelText = (level: RealTimeAlarmLevel) =>
  ({ emergency: '紧急', serious: '严重', warning: '警告', notice: '提示' })[level]
const getStatusColor = (status: RealTimeAlarmStatus) =>
  ({ unconfirmed: 'danger', confirmed: 'warning', processed: 'success' })[status]
const getStatusText = (status: RealTimeAlarmStatus) =>
  ({ unconfirmed: '未确认', confirmed: '已确认', processed: '已处理' })[status]

const refreshData = () => {
  ElMessage.success('数据已刷新')
}

const printLedger = () => {
  window.print()
}

const searchRecords = () => {
  ElMessage.success('搜索完成')
}

const openCreateDialog = () => {
  createForm.name = ''
  createForm.dataPointName = ''
  createForm.deviceName = ''
  createForm.value = ''
  createForm.level = 'warning'
  createForm.description = ''
  createDialogVisible.value = true
}

const submitCreate = () => {
  if (!isAdmin.value) {
    ElMessage.warning('当前账号没有新增权限')
    return
  }
  if (!createForm.name || !createForm.deviceName || !createForm.dataPointName || !createForm.value || !createForm.description) {
    ElMessage.warning('请补全报警信息')
    return
  }

  alarmStore.createAlarm({
    name: createForm.name,
    dataPointName: createForm.dataPointName,
    deviceName: createForm.deviceName,
    value: createForm.value,
    level: createForm.level,
    description: createForm.description,
  })
  createDialogVisible.value = false
  ElMessage.success('报警新增成功')
}
</script>

<style scoped lang="scss">
.alarm-ledger { padding: 24px; background: var(--background-color); min-height: calc(100vh - 120px); }
.page-title { margin-bottom: 24px; h2 { margin: 0 0 8px; color: var(--text-color); font-size: 22px; } p { margin: 0; color: var(--muted-text-color); } }
.role-alert { margin-bottom: 24px; }
.stats-cards { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-bottom: 24px; }
.stat-item { text-align: center; }
.stat-label { color: var(--muted-text-color); margin-bottom: 8px; }
.stat-value { color: var(--primary-color); font-size: 24px; font-weight: 700; }
.toolbar, .search-filter, .action-buttons { display: flex; gap: 16px; flex-wrap: wrap; }
.toolbar { justify-content: space-between; margin-bottom: 24px; }
.time-range-selector { margin-bottom: 24px; }
.table-card { border-radius: 12px; overflow: hidden; }
.card-header { display: flex; align-items: center; justify-content: space-between; }
@media (max-width: 768px) {
  .alarm-ledger { padding: 16px; }
  .stats-cards { grid-template-columns: 1fr; }
  .toolbar, .search-filter, .action-buttons { flex-direction: column; }
}
</style>
