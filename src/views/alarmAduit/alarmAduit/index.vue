<template>
  <div class="alarm-audit-page">
    <div class="page-header">
      <div>
        <h2>报警审核中心</h2>
        <p>管理员可执行通过或驳回，普通用户仅可查看报警状态和审核结果。</p>
      </div>
      <div class="header-actions">
        <el-button @click="resetFilters">重置筛选</el-button>
        <el-button type="primary" @click="openCreateDialog">新增审核单</el-button>
      </div>
    </div>

    <el-alert
      v-if="!isAdmin"
      class="role-alert"
      type="info"
      :closable="false"
      show-icon
      title="当前登录角色为 user，仅可查看报警状态，不能进行通过或驳回操作。"
    />

    <div class="stats-grid">
      <el-card v-for="item in statsCards" :key="item.label" shadow="hover" class="stat-card">
        <div class="stat-label">{{ item.label }}</div>
        <div class="stat-value" :class="item.className">{{ item.value }}</div>
      </el-card>
    </div>

    <el-card class="filter-card" shadow="never">
      <div class="filter-bar">
        <el-input v-model="searchQuery" placeholder="搜索报警名称、申请人或区域" clearable>
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-select v-model="statusFilter" placeholder="审核状态">
          <el-option label="全部状态" value="all" />
          <el-option label="待审核" value="pending" />
          <el-option label="已通过" value="approved" />
          <el-option label="已驳回" value="rejected" />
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
      </div>
    </el-card>

    <el-card shadow="never">
      <div class="table-toolbar">
        <div class="toolbar-title">审核列表</div>
        <div v-if="isAdmin" class="toolbar-actions">
          <el-button type="success" :disabled="pendingSelection.length === 0" @click="batchApprove">
            批量通过
          </el-button>
          <el-button type="danger" :disabled="pendingSelection.length === 0" @click="batchReject">
            批量驳回
          </el-button>
        </div>
      </div>

      <el-table :data="pagedList" stripe @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" :selectable="isRowSelectable" />
        <el-table-column prop="id" label="单号" width="110" />
        <el-table-column prop="alarmName" label="报警名称" min-width="220" />
        <el-table-column prop="area" label="区域" width="120" />
        <el-table-column prop="applicant" label="申请人" width="110" />
        <el-table-column prop="applyTime" label="申请时间" width="180" />
        <el-table-column prop="level" label="等级" width="100">
          <template #default="{ row }">
            <el-tag :type="getLevelTagType(row.level)">{{ getLevelText(row.level) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="auditor" label="审核人" width="120">
          <template #default="{ row }">
            {{ row.auditor || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="auditTime" label="审核时间" width="180">
          <template #default="{ row }">
            {{ row.auditTime || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button text type="primary" @click="viewDetail(row.id)">详情</el-button>
            <el-button
              v-if="isAdmin && row.status === 'pending'"
              text
              type="success"
              @click="openAuditDialog(row.id, 'approved')"
            >
              通过
            </el-button>
            <el-button
              v-if="isAdmin && row.status === 'pending'"
              text
              type="danger"
              @click="openAuditDialog(row.id, 'rejected')"
            >
              驳回
            </el-button>
            <span v-if="!isAdmin" class="readonly-text">只读</span>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :page-sizes="[5, 10, 20, 50]"
          :total="filteredList.length"
        />
      </div>
    </el-card>

    <el-dialog v-model="auditDialogVisible" :title="auditTitle" width="520px">
      <el-form :model="auditForm" label-width="88px">
        <el-form-item label="审核意见">
          <el-input v-model="auditForm.comment" type="textarea" :rows="4" placeholder="请输入审核意见" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="auditDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAudit">确认</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="createDialogVisible" title="新增审核单" width="560px">
      <el-form :model="createForm" label-width="88px">
        <el-form-item label="报警名称">
          <el-input v-model="createForm.alarmName" placeholder="请输入报警名称" />
        </el-form-item>
        <el-form-item label="区域">
          <el-select v-model="createForm.area" placeholder="请选择区域">
            <el-option label="生产车间" value="生产车间" />
            <el-option label="仓储区域" value="仓储区域" />
            <el-option label="动力区域" value="动力区域" />
            <el-option label="办公区域" value="办公区域" />
          </el-select>
        </el-form-item>
        <el-form-item label="申请人">
          <el-input v-model="createForm.applicant" readonly />
        </el-form-item>
        <el-form-item label="报警等级">
          <el-select v-model="createForm.level" placeholder="请选择等级">
            <el-option label="紧急" value="emergency" />
            <el-option label="严重" value="serious" />
            <el-option label="一般" value="warning" />
            <el-option label="提示" value="notice" />
          </el-select>
        </el-form-item>
        <el-form-item label="说明">
          <el-input v-model="createForm.description" type="textarea" :rows="4" placeholder="请输入说明" />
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
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import {
  useAlarmAuditStore,
  type AlarmLevel,
  type AuditItem,
  type AuditStatus,
} from '@/stores/alarmAudit'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const auditStore = useAlarmAuditStore()

const isAdmin = computed(() => authStore.isAdmin)
const currentUsername = computed(() => authStore.currentUser?.username ?? 'user')

const searchQuery = ref('')
const statusFilter = ref<'all' | AuditStatus>('all')
const levelFilter = ref<'all' | AlarmLevel>('all')
const dateRange = ref<string[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const selectedRows = ref<AuditItem[]>([])
const auditDialogVisible = ref(false)
const createDialogVisible = ref(false)
const currentAuditId = ref('')
const auditAction = ref<AuditStatus>('approved')
const auditForm = reactive({ comment: '' })
const createForm = reactive({
  alarmName: '',
  area: '生产车间',
  applicant: currentUsername.value,
  level: 'warning' as AlarmLevel,
  description: '',
})

watch(currentUsername, (value) => {
  createForm.applicant = value
})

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

const statusText: Record<AuditStatus, string> = {
  pending: '待审核',
  approved: '已通过',
  rejected: '已驳回',
}

const statusTagType: Record<AuditStatus, 'warning' | 'success' | 'danger'> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
}

const getLevelText = (level: AlarmLevel) => levelText[level]
const getLevelTagType = (level: AlarmLevel) => levelTagType[level]
const getStatusText = (status: AuditStatus) => statusText[status]
const getStatusTagType = (status: AuditStatus) => statusTagType[status]

const filteredList = computed(() =>
  auditStore.records.filter((item) => {
    const keyword = searchQuery.value.trim().toLowerCase()
    const matchKeyword =
      !keyword || [item.alarmName, item.applicant, item.area].some((field) => field.toLowerCase().includes(keyword))
    const matchStatus = statusFilter.value === 'all' || item.status === statusFilter.value
    const matchLevel = levelFilter.value === 'all' || item.level === levelFilter.value
    const hasDateRange = dateRange.value.length === 2
    const startDate = hasDateRange ? dateRange.value[0] ?? '' : ''
    const endDate = hasDateRange ? dateRange.value[1] ?? '' : ''
    const matchDate =
      !hasDateRange || (item.applyTime.slice(0, 10) >= startDate && item.applyTime.slice(0, 10) <= endDate)

    return matchKeyword && matchStatus && matchLevel && matchDate
  }),
)

const pagedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredList.value.slice(start, start + pageSize.value)
})

const statsCards = computed(() => [
  { label: '待审核', value: auditStore.records.filter((item) => item.status === 'pending').length, className: 'pending' },
  { label: '已通过', value: auditStore.records.filter((item) => item.status === 'approved').length, className: 'approved' },
  { label: '已驳回', value: auditStore.records.filter((item) => item.status === 'rejected').length, className: 'rejected' },
  { label: '总单数', value: auditStore.records.length, className: 'total' },
])

const pendingSelection = computed(() => selectedRows.value.filter((item) => item.status === 'pending'))
const auditTitle = computed(() => (auditAction.value === 'approved' ? '审核通过' : '审核驳回'))

const resetFilters = () => {
  searchQuery.value = ''
  statusFilter.value = 'all'
  levelFilter.value = 'all'
  dateRange.value = []
  currentPage.value = 1
}

const handleSelectionChange = (rows: AuditItem[]) => {
  selectedRows.value = rows
}

const isRowSelectable = (row: AuditItem) => isAdmin.value && row.status === 'pending'

const viewDetail = (id: string) => {
  router.push({
    path: '/alarmAduit/detail',
    query: { id },
  })
}

const openAuditDialog = (id: string, status: AuditStatus) => {
  if (!isAdmin.value) {
    ElMessage.warning('当前账号没有审核权限')
    return
  }

  currentAuditId.value = id
  auditAction.value = status
  auditForm.comment = ''
  auditDialogVisible.value = true
}

const submitAudit = () => {
  if (!isAdmin.value) {
    ElMessage.warning('当前账号没有审核权限')
    return
  }

  const success = auditStore.updateStatus(
    currentAuditId.value,
    auditAction.value,
    currentUsername.value,
    auditForm.comment,
  )

  if (!success) {
    ElMessage.error('审核记录不存在')
    return
  }

  auditDialogVisible.value = false
  ElMessage.success(auditAction.value === 'approved' ? '审核已通过' : '审核已驳回')
}

const applyBatch = async (status: AuditStatus) => {
  if (!isAdmin.value) {
    ElMessage.warning('当前账号没有审核权限')
    return
  }

  if (pendingSelection.value.length === 0) {
    ElMessage.warning('请先选择待审核记录')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要将选中的 ${pendingSelection.value.length} 条记录${status === 'approved' ? '批量通过' : '批量驳回'}吗？`,
      '操作确认',
      { type: 'warning' },
    )
  } catch {
    return
  }

  const changed = auditStore.batchUpdateStatus(
    pendingSelection.value.map((item) => item.id),
    status,
    currentUsername.value,
    status === 'approved' ? '批量审核通过' : '批量审核驳回',
  )

  if (changed === 0) {
    ElMessage.warning('没有可处理的待审核记录')
    return
  }

  selectedRows.value = []
  ElMessage.success(status === 'approved' ? '批量通过完成' : '批量驳回完成')
}

const batchApprove = () => applyBatch('approved')
const batchReject = () => applyBatch('rejected')

const openCreateDialog = () => {
  createForm.alarmName = ''
  createForm.area = '生产车间'
  createForm.applicant = currentUsername.value
  createForm.level = 'warning'
  createForm.description = ''
  createDialogVisible.value = true
}

const submitCreate = () => {
  if (!createForm.alarmName || !createForm.applicant || !createForm.description) {
    ElMessage.warning('请补全审核单信息')
    return
  }

  auditStore.createRecord({
    alarmName: createForm.alarmName,
    area: createForm.area,
    applicant: createForm.applicant,
    level: createForm.level,
    description: createForm.description,
  })

  createDialogVisible.value = false
  ElMessage.success('审核单已创建')
}
</script>

<style scoped lang="scss">
.alarm-audit-page {
  padding: 24px;
  min-height: calc(100vh - 120px);
  background: var(--background-color);
}

.page-header,
.filter-card,
.stat-card {
  border-radius: 16px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 20px;

  h2 {
    margin: 0 0 8px;
    font-size: 28px;
    color: var(--text-color);
  }

  p {
    margin: 0;
    color: var(--el-text-color-secondary);
  }
}

.role-alert {
  margin-bottom: 20px;
}

.header-actions,
.filter-bar,
.toolbar-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  .stat-label {
    font-size: 14px;
    color: var(--el-text-color-secondary);
  }

  .stat-value {
    margin-top: 10px;
    font-size: 32px;
    font-weight: 700;
    color: var(--text-color);
  }

  .pending {
    color: #e6a23c;
  }

  .approved {
    color: #67c23a;
  }

  .rejected {
    color: #f56c6c;
  }
}

.filter-card {
  margin-bottom: 20px;
}

.filter-bar {
  display: grid;
  grid-template-columns: 2fr repeat(3, minmax(180px, 1fr));
  align-items: center;
}

.table-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.toolbar-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-color);
}

.pagination-wrap {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.readonly-text {
  color: var(--el-text-color-secondary);
  font-size: 13px;
}

@media (max-width: 1200px) {
  .filter-bar {
    grid-template-columns: repeat(2, minmax(220px, 1fr));
  }
}

@media (max-width: 768px) {
  .alarm-audit-page {
    padding: 16px;
  }

  .page-header,
  .table-toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-bar {
    grid-template-columns: 1fr;
  }
}
</style>
