<template>
  <div class="real-time-data-config">
    <div class="page-title">
      <h2>实时数据配置管理</h2>
      <p>维护数据点参数、阈值、采样频率和相关配置。</p>
    </div>

    <div class="action-buttons">
      <el-button type="primary" @click="openAddDialog">新增配置</el-button>
      <el-button type="success" @click="importRules">导入配置</el-button>
      <el-button type="info" @click="exportConfig">导出配置</el-button>
    </div>

    <div class="config-list">
      <el-table :data="pagedConfigList" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="配置名称" width="220" />
        <el-table-column prop="dataPointName" label="关联数据点" width="180" />
        <el-table-column prop="type" label="配置类型" width="140">
          <template #default="scope">
            <el-tag :type="getTypeColor(scope.row.type)">{{ scope.row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="value" label="配置值" />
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
        <el-table-column prop="updateTime" label="更新时间" width="180" />
        <el-table-column label="操作" width="220">
          <template #default="scope">
            <el-button size="small" type="primary" text @click="viewConfig(scope.row)">查看</el-button>
            <el-button size="small" type="success" text @click="editConfig(scope.row)">编辑</el-button>
            <el-button size="small" type="danger" text @click="deleteConfig(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="pagination">
      <el-pagination
        layout="total, sizes, prev, pager, next, jumper"
        :total="configList.length"
        :page-size="pageSize"
        :current-page="currentPage"
        :page-sizes="[10, 20, 50, 100]"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑配置' : '新增配置'" width="620px">
      <el-form :model="formData" label-width="100px">
        <el-form-item label="配置名称">
          <el-input v-model="formData.name" placeholder="请输入配置名称" />
        </el-form-item>
        <el-form-item label="关联数据点">
          <el-select v-model="formData.dataPointId" placeholder="请选择数据点">
            <el-option v-for="item in dataPointOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="配置类型">
          <el-select v-model="formData.type" placeholder="请选择配置类型">
            <el-option label="阈值设置" value="阈值设置" />
            <el-option label="采样频率" value="采样频率" />
            <el-option label="报警配置" value="报警配置" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="配置值">
          <el-input v-model="formData.value" placeholder="请输入配置值" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="formData.description" type="textarea" :rows="3" placeholder="请输入配置描述" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="formData.status" active-text="启用" inactive-text="禁用" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveConfig">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog v-model="viewDialogVisible" title="查看配置" width="620px">
      <el-form :model="viewFormData" label-width="100px">
        <el-form-item label="配置名称"><el-input :value="viewFormData.name" disabled /></el-form-item>
        <el-form-item label="关联数据点"><el-input :value="viewFormData.dataPointName" disabled /></el-form-item>
        <el-form-item label="配置类型"><el-input :value="viewFormData.type" disabled /></el-form-item>
        <el-form-item label="配置值"><el-input :value="viewFormData.value" disabled /></el-form-item>
        <el-form-item label="描述"><el-input :value="viewFormData.description" type="textarea" :rows="3" disabled /></el-form-item>
        <el-form-item label="状态"><el-input :value="viewFormData.status ? '启用' : '禁用'" disabled /></el-form-item>
        <el-form-item label="更新时间"><el-input :value="viewFormData.updateTime" disabled /></el-form-item>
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
import { computed, onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { mockDataPoints } from '@/mock/dataPoints'

type ConfigItem = {
  id: number
  name: string
  dataPointId: string
  dataPointName: string
  type: string
  value: string
  description: string
  status: boolean
  updateTime: string
}

const currentPage = ref(1)
const pageSize = ref(10)

const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const isEdit = ref(false)

const formData = ref<ConfigItem>({
  id: 0,
  name: '',
  dataPointId: '',
  dataPointName: '',
  type: '阈值设置',
  value: '',
  description: '',
  status: true,
  updateTime: '',
})

const viewFormData = ref<ConfigItem>({
  id: 0,
  name: '',
  dataPointId: '',
  dataPointName: '',
  type: '',
  value: '',
  description: '',
  status: true,
  updateTime: '',
})

const dataPointOptions = mockDataPoints.map((item) => ({
  label: item.name,
  value: item.id.toString(),
}))

const defaultConfigList: ConfigItem[] = [
  {
    id: 1,
    name: '温度阈值设置',
    dataPointId: '1',
    dataPointName: '温度传感器 1',
    type: '阈值设置',
    value: '20-30',
    description: '温度正常范围配置。',
    status: true,
    updateTime: '2026-03-04 14:30:00',
  },
  {
    id: 2,
    name: '湿度阈值设置',
    dataPointId: '2',
    dataPointName: '湿度传感器 1',
    type: '阈值设置',
    value: '40-60',
    description: '湿度正常范围配置。',
    status: true,
    updateTime: '2026-03-04 14:29:00',
  },
  {
    id: 3,
    name: '压力采样频率',
    dataPointId: '3',
    dataPointName: '压力传感器 1',
    type: '采样频率',
    value: '5000',
    description: '压力数据采样周期，单位毫秒。',
    status: false,
    updateTime: '2026-03-04 14:28:00',
  },
  {
    id: 4,
    name: '流量报警配置',
    dataPointId: '4',
    dataPointName: '流量传感器 1',
    type: '报警配置',
    value: '10-20',
    description: '流量告警触发范围配置。',
    status: true,
    updateTime: '2026-03-04 14:27:00',
  },
]

const loadConfigList = (): ConfigItem[] => {
  try {
    const savedData = localStorage.getItem('configList')
    return savedData ? JSON.parse(savedData) : defaultConfigList
  } catch (error) {
    console.error('Error loading config list:', error)
    return defaultConfigList
  }
}

const configList = ref<ConfigItem[]>(loadConfigList())

const saveToLocalStorage = () => {
  localStorage.setItem('configList', JSON.stringify(configList.value))
}

const pagedConfigList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return configList.value.slice(start, end)
})

const getTypeColor = (type: string) => {
  const colorMap: Record<string, string> = {
    阈值设置: 'primary',
    采样频率: 'success',
    报警配置: 'warning',
    其他: 'info',
  }

  return colorMap[type] ?? 'info'
}

const openAddDialog = () => {
  isEdit.value = false
  formData.value = {
    id: 0,
    name: '',
    dataPointId: '',
    dataPointName: '',
    type: '阈值设置',
    value: '',
    description: '',
    status: true,
    updateTime: '',
  }
  dialogVisible.value = true
}

const viewConfig = (row: ConfigItem) => {
  viewFormData.value = { ...row }
  viewDialogVisible.value = true
}

const editConfig = (row: ConfigItem) => {
  isEdit.value = true
  formData.value = { ...row }
  dialogVisible.value = true
}

const deleteConfig = (row: ConfigItem) => {
  ElMessageBox.confirm('确定要删除该配置吗？', '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      configList.value = configList.value.filter((item) => item.id !== row.id)
      saveToLocalStorage()
      ElMessage.success('删除成功')
    })
    .catch(() => {})
}

const updateStatus = (row: ConfigItem) => {
  saveToLocalStorage()
  ElMessage.success(`配置“${row.name}”状态已更新`)
}

const importRules = () => {
  ElMessage.info('导入功能可按需要继续扩展')
}

const saveConfig = () => {
  if (!formData.value.name || !formData.value.dataPointId || !formData.value.type || !formData.value.value) {
    ElMessage.error('请完整填写配置内容')
    return
  }

  const selectedPoint = dataPointOptions.find((item) => item.value === formData.value.dataPointId)
  formData.value.dataPointName = selectedPoint?.label ?? '未知数据点'
  formData.value.updateTime = new Date().toISOString().slice(0, 19).replace('T', ' ')

  if (isEdit.value) {
    const index = configList.value.findIndex((item) => item.id === formData.value.id)
    if (index !== -1) configList.value[index] = { ...formData.value }
  } else {
    configList.value.push({
      ...formData.value,
      id: Math.max(0, ...configList.value.map((item) => item.id)) + 1,
    })
  }

  saveToLocalStorage()
  dialogVisible.value = false
  ElMessage.success('保存成功')
}

const exportConfig = () => {
  const exportData = JSON.stringify(configList.value, null, 2)
  const blob = new Blob([exportData], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `config-${new Date().toISOString().split('T')[0]}.json`
  link.click()
  URL.revokeObjectURL(url)
  ElMessage.success('导出成功')
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
}

const handleCurrentChange = (current: number) => {
  currentPage.value = current
}

onMounted(saveToLocalStorage)
</script>

<style scoped lang="scss">
.real-time-data-config {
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
.dialog-footer {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.action-buttons,
.config-list {
  margin-bottom: 24px;
}

.config-list {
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
  .real-time-data-config {
    padding: 16px;
  }

  .action-buttons {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
