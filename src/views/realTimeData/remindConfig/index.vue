<template>
  <div class="remind-config">
    <div class="page-title">
      <h2>提醒配置</h2>
      <p>管理数据点的提醒规则、通知方式和发送记录。</p>
    </div>

    <div class="action-buttons">
      <el-button type="primary" @click="openAddDialog">新增提醒</el-button>
      <el-button type="success" @click="importRules">导入规则</el-button>
      <el-button type="info" @click="exportRules">导出规则</el-button>
      <el-button type="warning" @click="viewRemindHistory">查看历史</el-button>
      <el-button type="danger" :disabled="selectedRules.length === 0" @click="batchDelete">批量删除</el-button>
    </div>

    <div class="search-filter">
      <el-input v-model="searchQuery" placeholder="搜索提醒名称或数据点" style="width: 320px" />
      <el-select v-model="statusFilter" placeholder="按状态筛选" style="width: 160px">
        <el-option label="全部" value="all" />
        <el-option label="启用" value="true" />
        <el-option label="禁用" value="false" />
      </el-select>
      <el-select v-model="methodFilter" placeholder="按提醒方式筛选" style="width: 180px">
        <el-option label="全部" value="all" />
        <el-option label="邮件" value="邮件" />
        <el-option label="短信" value="短信" />
        <el-option label="系统通知" value="系统通知" />
        <el-option label="微信" value="微信" />
      </el-select>
      <el-button type="primary" @click="handleSearch">搜索</el-button>
    </div>

    <div class="remind-list">
      <el-table :data="pagedRemindRules" style="width: 100%" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="提醒名称" width="200" />
        <el-table-column prop="dataPointName" label="关联数据点" width="180" />
        <el-table-column prop="condition" label="触发条件" width="180" />
        <el-table-column prop="method" label="提醒方式" width="120">
          <template #default="scope">
            <el-tag :type="getMethodColor(scope.row.method)">{{ scope.row.method }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="140">
          <template #default="scope">
            <el-switch
              v-model="scope.row.status"
              active-text="启用"
              inactive-text="禁用"
              @change="updateStatus(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="220">
          <template #default="scope">
            <el-button size="small" type="primary" text @click="viewRule(scope.row)">查看</el-button>
            <el-button size="small" type="success" text @click="editRule(scope.row)">编辑</el-button>
            <el-button size="small" type="danger" text @click="deleteRule(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="pagination">
      <el-pagination
        layout="total, sizes, prev, pager, next, jumper"
        :total="filteredRemindRules.length"
        :page-size="pageSize"
        :current-page="currentPage"
        :page-sizes="[10, 20, 50, 100]"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑提醒规则' : '新增提醒规则'" width="620px">
      <el-form :model="formData" label-width="120px">
        <el-form-item label="提醒名称">
          <el-input v-model="formData.name" placeholder="请输入提醒名称" />
        </el-form-item>
        <el-form-item label="关联数据点">
          <el-select v-model="formData.dataPointId" placeholder="请选择数据点">
            <el-option v-for="item in dataPointOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="触发条件">
          <el-select v-model="formData.conditionType" placeholder="条件类型" style="width: 120px; margin-right: 12px">
            <el-option label="大于" value=">" />
            <el-option label="小于" value="<" />
            <el-option label="等于" value="=" />
            <el-option label="范围" value="range" />
          </el-select>
          <el-input v-model="formData.conditionValue" placeholder="请输入条件值" style="flex: 1" />
        </el-form-item>
        <el-form-item label="提醒方式">
          <el-select v-model="formData.method" placeholder="请选择提醒方式">
            <el-option label="邮件" value="邮件" />
            <el-option label="短信" value="短信" />
            <el-option label="系统通知" value="系统通知" />
            <el-option label="微信" value="微信" />
          </el-select>
        </el-form-item>
        <el-form-item label="接收人">
          <el-input v-model="formData.recipients" placeholder="多个接收人请用英文逗号分隔" />
        </el-form-item>
        <el-form-item label="提醒频率">
          <el-select v-model="formData.frequency" placeholder="请选择提醒频率">
            <el-option label="立即发送" value="immediate" />
            <el-option label="每 5 分钟" value="5min" />
            <el-option label="每 15 分钟" value="15min" />
            <el-option label="每 30 分钟" value="30min" />
            <el-option label="每小时" value="1h" />
          </el-select>
        </el-form-item>
        <el-form-item label="有效期">
          <el-date-picker v-model="formData.expireTime" type="datetime" placeholder="选择有效期" style="width: 100%" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="formData.description" type="textarea" :rows="3" placeholder="请输入规则描述" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="formData.status" active-text="启用" inactive-text="禁用" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveRule">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog v-model="historyDialogVisible" title="提醒发送历史" width="860px">
      <div class="history-search">
        <el-input v-model="historySearchQuery" placeholder="搜索历史记录" style="width: 280px" />
        <el-date-picker
          v-model="historyDateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        />
        <el-button type="primary" @click="searchHistory">搜索</el-button>
      </div>

      <el-table :data="filteredRemindHistory" style="width: 100%; margin-top: 16px">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="ruleName" label="提醒规则" />
        <el-table-column prop="dataPointName" label="数据点" width="160" />
        <el-table-column prop="triggerValue" label="触发值" width="120" />
        <el-table-column prop="condition" label="条件" width="120" />
        <el-table-column prop="method" label="提醒方式" width="120">
          <template #default="scope">
            <el-tag :type="getMethodColor(scope.row.method)">{{ scope.row.method }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="recipients" label="接收人" />
        <el-table-column prop="sendTime" label="发送时间" width="180" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'success' ? 'success' : 'danger'">
              {{ scope.row.status === 'success' ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <el-dialog v-model="viewDialogVisible" title="查看提醒规则" width="620px">
      <el-form :model="viewFormData" label-width="120px">
        <el-form-item label="提醒名称"><el-input v-model="viewFormData.name" disabled /></el-form-item>
        <el-form-item label="关联数据点"><el-input v-model="viewFormData.dataPointName" disabled /></el-form-item>
        <el-form-item label="触发条件"><el-input v-model="viewFormData.condition" disabled /></el-form-item>
        <el-form-item label="提醒方式"><el-input v-model="viewFormData.method" disabled /></el-form-item>
        <el-form-item label="接收人"><el-input v-model="viewFormData.recipients" disabled /></el-form-item>
        <el-form-item label="提醒频率"><el-input v-model="viewFormData.frequency" disabled /></el-form-item>
        <el-form-item label="有效期"><el-input v-model="viewFormData.expireTime" disabled /></el-form-item>
        <el-form-item label="描述"><el-input v-model="viewFormData.description" type="textarea" :rows="3" disabled /></el-form-item>
        <el-form-item label="状态"><el-input :value="viewFormData.status ? '启用' : '禁用'" disabled /></el-form-item>
        <el-form-item label="创建时间"><el-input v-model="viewFormData.createTime" disabled /></el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="viewDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { mockDataPoints } from '@/mock/dataPoints'

type RemindRule = {
  id: number
  name: string
  dataPointId: string
  dataPointName: string
  conditionType?: string
  conditionValue?: string
  condition: string
  method: string
  recipients: string
  frequency: string
  expireTime: string
  description: string
  status: boolean
  createTime: string
}

type RemindHistory = {
  id: number
  ruleName: string
  dataPointName: string
  triggerValue: string
  condition: string
  method: string
  recipients: string
  sendTime: string
  status: 'success' | 'fail'
}

const dataPointOptions = mockDataPoints.map((item) => ({
  label: item.name,
  value: item.id.toString(),
}))

const searchQuery = ref('')
const statusFilter = ref('all')
const methodFilter = ref('all')
const currentPage = ref(1)
const pageSize = ref(10)

const dialogVisible = ref(false)
const historyDialogVisible = ref(false)
const viewDialogVisible = ref(false)
const isEdit = ref(false)

const formData = ref<RemindRule>({
  id: 0,
  name: '',
  dataPointId: '',
  dataPointName: '',
  conditionType: '>',
  conditionValue: '',
  condition: '',
  method: '系统通知',
  recipients: '',
  frequency: 'immediate',
  expireTime: '',
  description: '',
  status: true,
  createTime: '',
})

const viewFormData = ref<RemindRule>({
  id: 0,
  name: '',
  dataPointId: '',
  dataPointName: '',
  condition: '',
  method: '',
  recipients: '',
  frequency: '',
  expireTime: '',
  description: '',
  status: true,
  createTime: '',
})

const selectedRules = ref<RemindRule[]>([])
const historySearchQuery = ref('')
const historyDateRange = ref<string[]>([])

const remindHistory = ref<RemindHistory[]>([
  {
    id: 1,
    ruleName: '温度超限提醒',
    dataPointName: '温度传感器 1',
    triggerValue: '32.5°C',
    condition: '>30°C',
    method: '系统通知',
    recipients: 'admin@example.com',
    sendTime: '2026-03-04 10:15:00',
    status: 'success',
  },
  {
    id: 2,
    ruleName: '湿度异常提醒',
    dataPointName: '湿度传感器 1',
    triggerValue: '25%',
    condition: '<30%',
    method: '邮件',
    recipients: 'admin@example.com',
    sendTime: '2026-03-04 09:30:00',
    status: 'success',
  },
  {
    id: 3,
    ruleName: '压力异常提醒',
    dataPointName: '压力传感器 1',
    triggerValue: '2.2MPa',
    condition: '>2.0MPa',
    method: '短信',
    recipients: '13800138000',
    sendTime: '2026-03-03 16:45:00',
    status: 'fail',
  },
])

const defaultRemindRules: RemindRule[] = [
  {
    id: 1,
    name: '温度超限提醒',
    dataPointId: '1',
    dataPointName: '温度传感器 1',
    condition: '>30°C',
    method: '系统通知',
    recipients: 'admin@example.com',
    frequency: 'immediate',
    expireTime: '2026-12-31 23:59:59',
    description: '温度超过阈值时立即提醒。',
    status: true,
    createTime: '2026-01-01 00:00:00',
  },
  {
    id: 2,
    name: '湿度异常提醒',
    dataPointId: '2',
    dataPointName: '湿度传感器 1',
    condition: '<30%',
    method: '邮件',
    recipients: 'admin@example.com',
    frequency: '5min',
    expireTime: '2026-12-31 23:59:59',
    description: '湿度过低时发送邮件提醒。',
    status: true,
    createTime: '2026-01-01 00:00:00',
  },
  {
    id: 3,
    name: '压力异常提醒',
    dataPointId: '3',
    dataPointName: '压力传感器 1',
    condition: '>2.0MPa',
    method: '短信',
    recipients: '13800138000',
    frequency: '15min',
    expireTime: '2026-12-31 23:59:59',
    description: '压力异常时短信提醒值班人员。',
    status: false,
    createTime: '2026-01-01 00:00:00',
  },
]

const loadRemindRulesFromLocalStorage = (): RemindRule[] => {
  try {
    const savedData = localStorage.getItem('remindRules')
    return savedData ? JSON.parse(savedData) : defaultRemindRules
  } catch (error) {
    console.error('Error loading remind rules from localStorage:', error)
    return defaultRemindRules
  }
}

const remindRules = ref<RemindRule[]>(loadRemindRulesFromLocalStorage())

const saveRemindRulesToLocalStorage = () => {
  localStorage.setItem('remindRules', JSON.stringify(remindRules.value))
}

const filteredRemindRules = computed(() => {
  let result = [...remindRules.value]

  if (statusFilter.value !== 'all') {
    result = result.filter((item) => item.status.toString() === statusFilter.value)
  }

  if (methodFilter.value !== 'all') {
    result = result.filter((item) => item.method === methodFilter.value)
  }

  if (searchQuery.value) {
    const keyword = searchQuery.value.toLowerCase()
    result = result.filter(
      (item) =>
        item.name.toLowerCase().includes(keyword) ||
        item.dataPointName.toLowerCase().includes(keyword),
    )
  }

  return result
})

const pagedRemindRules = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredRemindRules.value.slice(start, end)
})

const filteredRemindHistory = computed(() => {
  let result = [...remindHistory.value]

  if (historySearchQuery.value) {
    const keyword = historySearchQuery.value.toLowerCase()
    result = result.filter(
      (item) =>
        item.ruleName.toLowerCase().includes(keyword) ||
        item.dataPointName.toLowerCase().includes(keyword) ||
        item.triggerValue.toLowerCase().includes(keyword),
    )
  }

  if (historyDateRange.value.length === 2) {
    const [start, end] = historyDateRange.value.map((item) => new Date(item))
    result = result.filter((item) => {
      const sendTime = new Date(item.sendTime)
      return sendTime >= start && sendTime <= end
    })
  }

  return result
})

const getMethodColor = (method: string) => {
  const colorMap: Record<string, string> = {
    邮件: 'primary',
    短信: 'success',
    系统通知: 'warning',
    微信: 'info',
  }

  return colorMap[method] ?? 'info'
}

const openAddDialog = () => {
  isEdit.value = false
  formData.value = {
    id: 0,
    name: '',
    dataPointId: '',
    dataPointName: '',
    conditionType: '>',
    conditionValue: '',
    condition: '',
    method: '系统通知',
    recipients: '',
    frequency: 'immediate',
    expireTime: '',
    description: '',
    status: true,
    createTime: '',
  }
  dialogVisible.value = true
}

const viewRule = (row: RemindRule) => {
  viewFormData.value = { ...row }
  viewDialogVisible.value = true
}

const editRule = (row: RemindRule) => {
  isEdit.value = true
  formData.value = { ...row }
  const match = row.condition.match(/^([<>]=?|=|range)(.*)$/)
  if (match) {
    formData.value.conditionType = match[1]
    formData.value.conditionValue = match[2]
  }
  dialogVisible.value = true
}

const deleteRule = (row: RemindRule) => {
  ElMessageBox.confirm(`确定要删除提醒规则“${row.name}”吗？`, '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      remindRules.value = remindRules.value.filter((item) => item.id !== row.id)
      saveRemindRulesToLocalStorage()
      ElMessage.success('删除成功')
    })
    .catch(() => {})
}

const batchDelete = () => {
  if (selectedRules.value.length === 0) {
    ElMessage.warning('请先选择要删除的提醒规则')
    return
  }

  ElMessageBox.confirm(`确定要删除选中的 ${selectedRules.value.length} 条提醒规则吗？`, '批量删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      const ids = selectedRules.value.map((item) => item.id)
      remindRules.value = remindRules.value.filter((item) => !ids.includes(item.id))
      selectedRules.value = []
      saveRemindRulesToLocalStorage()
      ElMessage.success('批量删除成功')
    })
    .catch(() => {})
}

const updateStatus = (row: RemindRule) => {
  saveRemindRulesToLocalStorage()
  ElMessage.success(`规则“${row.name}”状态已更新`)
}

const saveRule = () => {
  if (!formData.value.name || !formData.value.dataPointId || !formData.value.conditionValue || !formData.value.recipients) {
    ElMessage.error('请完整填写提醒规则')
    return
  }

  formData.value.condition = `${formData.value.conditionType}${formData.value.conditionValue}`
  formData.value.dataPointName =
    dataPointOptions.find((item) => item.value === formData.value.dataPointId)?.label ?? '未知数据点'

  if (isEdit.value) {
    const index = remindRules.value.findIndex((item) => item.id === formData.value.id)
    if (index !== -1) remindRules.value[index] = { ...formData.value }
  } else {
    remindRules.value.push({
      ...formData.value,
      id: Math.max(0, ...remindRules.value.map((item) => item.id)) + 1,
      createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
    })
  }

  saveRemindRulesToLocalStorage()
  dialogVisible.value = false
  ElMessage.success('保存成功')
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
}

const handleCurrentChange = (current: number) => {
  currentPage.value = current
}

const handleSelectionChange = (selection: RemindRule[]) => {
  selectedRules.value = selection
}

const importRules = () => {
  ElMessage.info('导入功能可按需要继续扩展')
}

const exportRules = () => {
  const csvContent = [
    ['ID', '提醒名称', '关联数据点', '触发条件', '提醒方式', '接收人', '提醒频率', '有效期', '状态', '创建时间'],
    ...remindRules.value.map((item) => [
      item.id,
      item.name,
      item.dataPointName,
      item.condition,
      item.method,
      item.recipients,
      item.frequency,
      item.expireTime,
      item.status ? '启用' : '禁用',
      item.createTime,
    ]),
  ]
    .map((row) => row.join(','))
    .join('\n')

  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `提醒规则_${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  ElMessage.success('导出成功')
}

const viewRemindHistory = () => {
  historyDialogVisible.value = true
}

const searchHistory = () => {
  ElMessage.success('搜索完成')
}

const handleSearch = () => {
  currentPage.value = 1
  ElMessage.success('搜索完成')
}
</script>

<style scoped lang="scss">
.remind-config {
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

.action-buttons,
.search-filter,
.history-search,
.dialog-footer {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.action-buttons,
.search-filter,
.remind-list {
  margin-bottom: 24px;
}

.remind-list {
  background: var(--content-bg);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  overflow: hidden;
}

.pagination,
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 768px) {
  .remind-config {
    padding: 16px;
  }

  .action-buttons,
  .search-filter,
  .history-search {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
