<template>
  <div class="go-alarm">
    <div class="page-title">
      <h2>报警规则设置</h2>
      <p>统一维护报警规则、触发条件和启停状态。</p>
    </div>

    <div class="quick-actions">
      <el-card class="quick-card" shadow="hover">
        <div class="quick-item">
          <span>新增规则</span>
          <el-button type="primary" size="small" @click="openAddRuleDialog">立即操作</el-button>
        </div>
      </el-card>
      <el-card class="quick-card" shadow="hover">
        <div class="quick-item">
          <span>导出规则</span>
          <el-button type="info" size="small" @click="exportRules">立即操作</el-button>
        </div>
      </el-card>
      <el-card class="quick-card" shadow="hover">
        <div class="quick-item">
          <span>批量删除</span>
          <el-button type="danger" size="small" @click="batchDeleteRules">立即操作</el-button>
        </div>
      </el-card>
    </div>

    <div class="rule-list">
      <el-table :data="pagedAlarmRules" style="width: 100%" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="规则名称" width="220" />
        <el-table-column prop="dataPointName" label="关联数据点" width="180" />
        <el-table-column prop="condition" label="触发条件" />
        <el-table-column prop="level" label="报警级别" width="120">
          <template #default="scope">
            <el-tag :type="getLevelColor(scope.row.level)">{{ getLevelText(scope.row.level) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="140">
          <template #default="scope">
            <el-switch
              v-model="scope.row.status"
              active-text="启用"
              inactive-text="禁用"
              @change="updateRuleStatus(scope.row)"
            />
          </template>
        </el-table-column>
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
        :total="alarmRules.length"
        :page-size="pageSize"
        :current-page="currentPage"
        :page-sizes="[10, 20, 50, 100]"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <el-dialog v-model="ruleDialogVisible" :title="isEditRule ? '编辑报警规则' : '新增报警规则'" width="620px">
      <el-form :model="ruleForm" label-width="120px">
        <el-form-item label="规则名称">
          <el-input v-model="ruleForm.name" placeholder="请输入规则名称" />
        </el-form-item>
        <el-form-item label="关联数据点">
          <el-select v-model="ruleForm.dataPointId" placeholder="请选择数据点">
            <el-option v-for="item in dataPointOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="触发条件">
          <el-select v-model="ruleForm.conditionType" style="width: 120px; margin-right: 12px">
            <el-option label="大于" value=">" />
            <el-option label="小于" value="<" />
            <el-option label="等于" value="=" />
            <el-option label="范围" value="range" />
          </el-select>
          <el-input v-model="ruleForm.conditionValue" placeholder="请输入条件值" style="flex: 1" />
        </el-form-item>
        <el-form-item label="报警级别">
          <el-select v-model="ruleForm.level" placeholder="请选择级别">
            <el-option label="紧急" value="emergency" />
            <el-option label="严重" value="serious" />
            <el-option label="警告" value="warning" />
            <el-option label="提示" value="notice" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="ruleForm.description" type="textarea" :rows="3" placeholder="请输入规则描述" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="ruleForm.status" active-text="启用" inactive-text="禁用" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="ruleDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveRule">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog v-model="viewDialogVisible" title="查看报警规则" width="620px">
      <el-form :model="viewForm" label-width="120px">
        <el-form-item label="规则名称"><el-input :value="viewForm.name" disabled /></el-form-item>
        <el-form-item label="关联数据点"><el-input :value="viewForm.dataPointName" disabled /></el-form-item>
        <el-form-item label="触发条件"><el-input :value="viewForm.condition" disabled /></el-form-item>
        <el-form-item label="报警级别"><el-input :value="getLevelText(viewForm.level)" disabled /></el-form-item>
        <el-form-item label="描述"><el-input :value="viewForm.description" type="textarea" :rows="3" disabled /></el-form-item>
        <el-form-item label="状态"><el-input :value="viewForm.status ? '启用' : '禁用'" disabled /></el-form-item>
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

type AlarmRule = {
  id: number
  name: string
  dataPointId: string
  dataPointName: string
  conditionType?: string
  conditionValue?: string
  condition: string
  level: string
  description: string
  status: boolean
}

const dataPointOptions = mockDataPoints.map((item) => ({
  label: item.name,
  value: item.id.toString(),
}))

const defaultAlarmRules: AlarmRule[] = [
  { id: 1, name: '温度过高', dataPointId: '1', dataPointName: '温度传感器 1', condition: '>30°C', level: 'emergency', description: '车间温度超出上限报警。', status: true },
  { id: 2, name: '湿度异常', dataPointId: '2', dataPointName: '湿度传感器 1', condition: '<30%', level: 'serious', description: '湿度低于阈值报警。', status: true },
  { id: 3, name: '压力异常', dataPointId: '3', dataPointName: '压力传感器 1', condition: '>2.0MPa', level: 'warning', description: '压力超限报警。', status: true },
  { id: 4, name: '流量异常', dataPointId: '4', dataPointName: '流量传感器 1', condition: '<5L/min', level: 'notice', description: '流量低于安全值报警。', status: true },
]

const loadAlarmRules = (): AlarmRule[] => {
  try {
    const saved = localStorage.getItem('alarmRules')
    return saved ? JSON.parse(saved) : defaultAlarmRules
  } catch {
    return defaultAlarmRules
  }
}

const alarmRules = ref<AlarmRule[]>(loadAlarmRules())
const currentPage = ref(1)
const pageSize = ref(10)
const multipleSelection = ref<AlarmRule[]>([])

const ruleDialogVisible = ref(false)
const viewDialogVisible = ref(false)
const isEditRule = ref(false)
const ruleForm = ref<AlarmRule>({
  id: 0,
  name: '',
  dataPointId: '',
  dataPointName: '',
  conditionType: '>',
  conditionValue: '',
  condition: '',
  level: 'warning',
  description: '',
  status: true,
})
const viewForm = ref<AlarmRule>({
  id: 0,
  name: '',
  dataPointId: '',
  dataPointName: '',
  condition: '',
  level: '',
  description: '',
  status: true,
})

const pagedAlarmRules = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return alarmRules.value.slice(start, start + pageSize.value)
})

const saveToLocalStorage = () => {
  localStorage.setItem('alarmRules', JSON.stringify(alarmRules.value))
}

const getLevelColor = (level: string) => ({
  emergency: 'danger',
  serious: 'warning',
  warning: 'primary',
  notice: 'info',
}[level] ?? 'info')

const getLevelText = (level: string) => ({
  emergency: '紧急',
  serious: '严重',
  warning: '警告',
  notice: '提示',
}[level] ?? level)

const handleSelectionChange = (val: AlarmRule[]) => {
  multipleSelection.value = val
}

const openAddRuleDialog = () => {
  isEditRule.value = false
  ruleForm.value = {
    id: 0,
    name: '',
    dataPointId: '',
    dataPointName: '',
    conditionType: '>',
    conditionValue: '',
    condition: '',
    level: 'warning',
    description: '',
    status: true,
  }
  ruleDialogVisible.value = true
}

const viewRule = (row: AlarmRule) => {
  viewForm.value = { ...row }
  viewDialogVisible.value = true
}

const editRule = (row: AlarmRule) => {
  isEditRule.value = true
  ruleForm.value = { ...row }
  const match = row.condition.match(/^([<>]=?|=|range)(.*)$/)
  if (match) {
    ruleForm.value.conditionType = match[1]
    ruleForm.value.conditionValue = match[2]
  }
  ruleDialogVisible.value = true
}

const deleteRule = (row: AlarmRule) => {
  ElMessageBox.confirm(`确定要删除规则“${row.name}”吗？`, '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    alarmRules.value = alarmRules.value.filter((item) => item.id !== row.id)
    saveToLocalStorage()
    ElMessage.success('删除成功')
  }).catch(() => {})
}

const batchDeleteRules = () => {
  if (!multipleSelection.value.length) {
    ElMessage.warning('请先选择要删除的规则')
    return
  }

  const ids = multipleSelection.value.map((item) => item.id)
  alarmRules.value = alarmRules.value.filter((item) => !ids.includes(item.id))
  multipleSelection.value = []
  saveToLocalStorage()
  ElMessage.success('批量删除成功')
}

const updateRuleStatus = (row: AlarmRule) => {
  saveToLocalStorage()
  ElMessage.success(`规则“${row.name}”状态已更新`)
}

const saveRule = () => {
  if (!ruleForm.value.name || !ruleForm.value.dataPointId || !ruleForm.value.conditionValue) {
    ElMessage.error('请完整填写规则内容')
    return
  }

  ruleForm.value.condition = `${ruleForm.value.conditionType}${ruleForm.value.conditionValue}`
  ruleForm.value.dataPointName =
    dataPointOptions.find((item) => item.value === ruleForm.value.dataPointId)?.label ?? '未知数据点'

  if (isEditRule.value) {
    const index = alarmRules.value.findIndex((item) => item.id === ruleForm.value.id)
    if (index !== -1) alarmRules.value[index] = { ...ruleForm.value }
  } else {
    alarmRules.value.push({
      ...ruleForm.value,
      id: Math.max(0, ...alarmRules.value.map((item) => item.id)) + 1,
    })
  }

  saveToLocalStorage()
  ruleDialogVisible.value = false
  ElMessage.success('保存成功')
}

const exportRules = () => {
  const blob = new Blob([JSON.stringify(alarmRules.value, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `alarm-rules-${new Date().toISOString().slice(0, 10)}.json`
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
</script>

<style scoped lang="scss">
.go-alarm { padding: 24px; background: var(--background-color); min-height: calc(100vh - 120px); }
.page-title { margin-bottom: 24px; h2 { margin: 0 0 8px; color: var(--text-color); font-size: 22px; } p { margin: 0; color: var(--muted-text-color); } }
.quick-actions { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-bottom: 24px; }
.quick-item { display: flex; justify-content: space-between; align-items: center; }
.rule-list { margin-bottom: 24px; background: var(--content-bg); border: 1px solid var(--border-color); border-radius: 12px; overflow: hidden; }
.pagination, .dialog-footer { display: flex; justify-content: flex-end; gap: 12px; }
@media (max-width: 768px) { .go-alarm { padding: 16px; } .quick-actions { grid-template-columns: 1fr; } }
</style>
