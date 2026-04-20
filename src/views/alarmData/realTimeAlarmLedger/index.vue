<template>
  <div class="real-time-alarm-ledger">
    <div class="page-title">
      <h2>实时报警台账</h2>
      <p>支持搜索、打印和查看报警台账。admin 可新增和处理报警，user 仅可查看。</p>
    </div>

    <el-alert
      v-if="!isAdmin"
      class="role-alert"
      type="info"
      :closable="false"
      show-icon
      title="当前登录角色为 user，仅可查看台账状态，不能新增或处理。"
    />

    <div class="stats-cards">
      <el-card class="stat-card"><div class="stat-item"><div class="stat-label">当前报警总数</div><div class="stat-value">{{ stats.total }}</div></div></el-card>
      <el-card class="stat-card"><div class="stat-item"><div class="stat-label">紧急报警</div><div class="stat-value">{{ stats.emergency }}</div></div></el-card>
      <el-card class="stat-card"><div class="stat-item"><div class="stat-label">严重报警</div><div class="stat-value">{{ stats.serious }}</div></div></el-card>
      <el-card class="stat-card"><div class="stat-item"><div class="stat-label">平均响应时间</div><div class="stat-value">{{ stats.avgResponseTime }} 分钟</div></div></el-card>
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
        <el-button @click="printReport">打印</el-button>
        <el-button v-if="isAdmin" type="primary" @click="openCreateDialog">新增报警</el-button>
      </div>
    </div>

    <div class="time-range-selector">
      <el-radio-group v-model="timeRange" size="small">
        <el-radio-button label="1h">近 1 小时</el-radio-button>
        <el-radio-button label="6h">近 6 小时</el-radio-button>
        <el-radio-button label="12h">近 12 小时</el-radio-button>
        <el-radio-button label="24h">近 24 小时</el-radio-button>
      </el-radio-group>
    </div>

    <div class="alarm-table">
      <el-card class="table-card">
        <template #header>
          <div class="card-header">
            <span>实时报警记录</span>
          </div>
        </template>
        <el-table :data="pagedAlarmRecords" @selection-change="handleSelectionChange">
          <el-table-column type="selection" width="55" :selectable="isRowSelectable" />
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="deviceName" label="设备名称" width="180" />
          <el-table-column prop="name" label="报警名称" width="180" />
          <el-table-column prop="level" label="报警级别" width="120">
            <template #default="{ row }">
              <el-tag :type="getLevelColor(row.level)">{{ getLevelText(row.level) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="报警时间" width="180" />
          <el-table-column prop="description" label="描述" />
          <el-table-column prop="status" label="状态" width="120">
            <template #default="{ row }">
              <el-tag :type="getStatusColor(row.status)">{{ getStatusText(row.status) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="180">
            <template #default="{ row }">
              <el-button size="small" type="primary" text @click="handleView(row)">查看</el-button>
              <el-button
                v-if="isAdmin && row.status !== 'processed'"
                size="small"
                type="success"
                text
                @click="handleProcess(row)"
              >
                处理
              </el-button>
              <span v-if="!isAdmin" class="readonly-text">只读</span>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <el-dialog v-model="viewDialogVisible" title="台账详情" width="620px">
      <el-form :model="viewForm" label-width="120px">
        <el-form-item label="报警ID"><el-input :value="viewForm.id" disabled /></el-form-item>
        <el-form-item label="设备名称"><el-input :value="viewForm.deviceName" disabled /></el-form-item>
        <el-form-item label="报警名称"><el-input :value="viewForm.name" disabled /></el-form-item>
        <el-form-item label="当前值"><el-input :value="viewForm.value" disabled /></el-form-item>
        <el-form-item label="报警级别"><el-input :value="getLevelText(viewForm.level)" disabled /></el-form-item>
        <el-form-item label="状态"><el-input :value="getStatusText(viewForm.status)" disabled /></el-form-item>
        <el-form-item label="报警时间"><el-input :value="viewForm.createTime" disabled /></el-form-item>
        <el-form-item label="描述"><el-input :value="viewForm.description" type="textarea" :rows="3" disabled /></el-form-item>
      </el-form>
    </el-dialog>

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
  type RealTimeAlarmItem,
  type RealTimeAlarmLevel,
  type RealTimeAlarmStatus,
} from '@/stores/realTimeAlarm'
import { useAuthStore } from '@/stores/auth'

const alarmStore = useRealTimeAlarmStore()
const authStore = useAuthStore()
const { records, stats } = storeToRefs(alarmStore)

const isAdmin = computed(() => authStore.isAdmin)
const timeRange = ref('6h')
const searchQuery = ref('')
const levelFilter = ref<'all' | RealTimeAlarmLevel>('all')
const statusFilter = ref<'all' | RealTimeAlarmStatus>('all')
const pageSize = ref(10)
const currentPage = ref(1)
const multipleSelection = ref<RealTimeAlarmItem[]>([])
const viewDialogVisible = ref(false)
const createDialogVisible = ref(false)
const viewForm = ref<RealTimeAlarmItem>({
  id: 0,
  name: '',
  dataPointName: '',
  deviceName: '',
  value: '',
  level: 'notice',
  status: 'unconfirmed',
  createTime: '',
  description: '',
})
const createForm = reactive({
  name: '',
  dataPointName: '',
  deviceName: '',
  value: '',
  level: 'warning' as RealTimeAlarmLevel,
  description: '',
})

const filteredRecords = computed(() => {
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

const pagedAlarmRecords = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredRecords.value.slice(start, start + pageSize.value)
})

const getLevelColor = (level: RealTimeAlarmLevel) =>
  ({ emergency: 'danger', serious: 'warning', warning: 'primary', notice: 'info' })[level]
const getLevelText = (level: RealTimeAlarmLevel) =>
  ({ emergency: '紧急', serious: '严重', warning: '警告', notice: '提示' })[level]
const getStatusColor = (status: RealTimeAlarmStatus) =>
  ({ unconfirmed: 'danger', confirmed: 'warning', processed: 'success' })[status]
const getStatusText = (status: RealTimeAlarmStatus) =>
  ({ unconfirmed: '未确认', confirmed: '已确认', processed: '已处理' })[status]

const isRowSelectable = (row: RealTimeAlarmItem) => isAdmin.value && row.status !== 'processed'

const handleSelectionChange = (selection: RealTimeAlarmItem[]) => {
  multipleSelection.value = selection
}

const refreshData = () => {
  ElMessage.success('数据已刷新')
}

const printReport = () => {
  window.print()
}

const searchRecords = () => {
  currentPage.value = 1
  ElMessage.success('搜索完成')
}

const handleView = (row: RealTimeAlarmItem) => {
  viewForm.value = { ...row }
  viewDialogVisible.value = true
}

const handleProcess = (row: RealTimeAlarmItem) => {
  if (!isAdmin.value) {
    ElMessage.warning('当前账号没有处理权限')
    return
  }
  alarmStore.updateStatus(row.id, 'processed')
  ElMessage.success('处理成功')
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
.real-time-alarm-ledger { padding: 24px; background: var(--background-color); min-height: calc(100vh - 120px); }
.page-title { margin-bottom: 24px; h2 { margin: 0 0 8px; color: var(--text-color); font-size: 22px; } p { margin: 0; color: var(--muted-text-color); } }
.role-alert { margin-bottom: 24px; }
.stats-cards { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-bottom: 24px; }
.stat-item { text-align: center; }.stat-label { color: var(--muted-text-color); margin-bottom: 8px; }.stat-value { color: var(--primary-color); font-size: 24px; font-weight: 700; }
.toolbar, .search-filter, .action-buttons { display: flex; gap: 16px; flex-wrap: wrap; }
.toolbar { justify-content: space-between; margin-bottom: 24px; }
.time-range-selector, .alarm-table { margin-bottom: 24px; }
.table-card { border-radius: 12px; overflow: hidden; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.readonly-text { color: var(--el-text-color-secondary); font-size: 13px; }
@media (max-width: 768px) { .real-time-alarm-ledger { padding: 16px; } .stats-cards { grid-template-columns: 1fr; } .toolbar, .search-filter, .action-buttons { flex-direction: column; } }
</style>
