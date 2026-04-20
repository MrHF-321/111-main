<template>
  <div class="alarm-audit-detail" v-if="detailData">
    <div class="page-title">
      <h2>
        <el-icon :size="20"><Document /></el-icon>
        审核详情
      </h2>
      <p>查看报警审核详情，并根据当前角色执行对应操作。</p>
    </div>

    <div class="action-buttons">
      <el-button @click="goBack">
        <el-icon><ArrowLeft /></el-icon>
        返回列表
      </el-button>
      <el-button type="primary" @click="exportDetail">
        <el-icon><Download /></el-icon>
        导出
      </el-button>
      <el-button type="success" @click="printDetail">
        <el-icon><Printer /></el-icon>
        打印
      </el-button>
    </div>

    <el-alert
      v-if="!isAdmin"
      type="info"
      :closable="false"
      show-icon
      title="当前登录角色为 user，仅可查看审核结果，不能在详情页执行通过或驳回。"
      class="role-alert"
    />

    <div class="info-section">
      <el-card>
        <template #header>
          <div class="card-header">
            <span>基本信息</span>
          </div>
        </template>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="审核 ID">{{ detailData.id }}</el-descriptions-item>
          <el-descriptions-item label="报警名称">{{ detailData.alarmName }}</el-descriptions-item>
          <el-descriptions-item label="申请人">{{ detailData.applicant }}</el-descriptions-item>
          <el-descriptions-item label="申请时间">{{ detailData.applyTime }}</el-descriptions-item>
          <el-descriptions-item label="报警级别">
            <el-tag :type="levelTypeMap[detailData.level]">{{ levelTextMap[detailData.level] }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="statusTypeMap[detailData.status]">{{ statusTextMap[detailData.status] }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="审核人">{{ detailData.auditor || '-' }}</el-descriptions-item>
          <el-descriptions-item label="审核时间">{{ detailData.auditTime || '-' }}</el-descriptions-item>
          <el-descriptions-item label="审核意见" :span="2">{{ detailData.comment || '-' }}</el-descriptions-item>
          <el-descriptions-item label="说明" :span="2">{{ detailData.description }}</el-descriptions-item>
        </el-descriptions>
      </el-card>
    </div>

    <div class="info-section" v-if="isAdmin && detailData.status === 'pending'">
      <el-card>
        <template #header>
          <div class="card-header">
            <span>审核操作</span>
          </div>
        </template>
        <el-form :model="auditForm" label-width="100px">
          <el-form-item label="审核结果">
            <el-radio-group v-model="auditForm.status">
              <el-radio label="approved">通过</el-radio>
              <el-radio label="rejected">驳回</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="审核意见">
            <el-input v-model="auditForm.comment" type="textarea" :rows="4" placeholder="请输入审核意见" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="submitAudit">提交审核</el-button>
            <el-button @click="goBack">取消</el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>

    <div class="info-section">
      <el-card>
        <template #header>
          <div class="card-header">
            <span>流程记录</span>
          </div>
        </template>
        <el-timeline>
          <el-timeline-item v-for="item in operationRecords" :key="item.time + item.title" :timestamp="item.time" :type="item.type">
            <div class="timeline-content">
              <h4>{{ item.title }}</h4>
              <p>{{ item.content }}</p>
              <p class="timeline-user">{{ item.user }}</p>
            </div>
          </el-timeline-item>
        </el-timeline>
      </el-card>
    </div>
  </div>

  <div v-else class="empty-state">
    <el-empty description="未找到对应审核单">
      <el-button type="primary" @click="goBack">返回列表</el-button>
    </el-empty>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, Document, Download, Printer } from '@element-plus/icons-vue'
import { useAlarmAuditStore, type AlarmLevel, type AuditStatus } from '@/stores/alarmAudit'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const auditStore = useAlarmAuditStore()

const auditId = computed(() => String(route.query.id ?? ''))
const detailData = computed(() => auditStore.getById(auditId.value))
const isAdmin = computed(() => authStore.isAdmin)
const currentUsername = computed(() => authStore.currentUser?.username ?? 'user')

const auditForm = reactive({
  status: 'approved' as AuditStatus,
  comment: '',
})

const levelTextMap: Record<AlarmLevel, string> = {
  emergency: '紧急',
  serious: '严重',
  warning: '一般',
  notice: '提示',
}

const levelTypeMap: Record<AlarmLevel, 'danger' | 'warning' | 'info' | 'success'> = {
  emergency: 'danger',
  serious: 'warning',
  warning: 'info',
  notice: 'success',
}

const statusTextMap: Record<AuditStatus, string> = {
  pending: '待审核',
  approved: '已通过',
  rejected: '已驳回',
}

const statusTypeMap: Record<AuditStatus, 'warning' | 'success' | 'danger'> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
}

const operationRecords = computed(() => {
  if (!detailData.value) return []

  const records = [
    {
      time: detailData.value.applyTime,
      type: 'primary',
      title: '提交审核单',
      content: `${detailData.value.applicant} 提交了报警审核申请。`,
      user: detailData.value.applicant,
    },
  ]

  if (detailData.value.status !== 'pending') {
    records.unshift({
      time: detailData.value.auditTime,
      type: detailData.value.status === 'approved' ? 'success' : 'danger',
      title: detailData.value.status === 'approved' ? '审核通过' : '审核驳回',
      content: detailData.value.comment || '未填写审核意见',
      user: detailData.value.auditor || '-',
    })
  }

  return records
})

const goBack = () => {
  router.push('/alarmAduit/alarmAduit')
}

const exportDetail = () => {
  if (!detailData.value) return

  const rows = [
    ['审核ID', detailData.value.id],
    ['报警名称', detailData.value.alarmName],
    ['申请人', detailData.value.applicant],
    ['申请时间', detailData.value.applyTime],
    ['报警级别', levelTextMap[detailData.value.level]],
    ['状态', statusTextMap[detailData.value.status]],
    ['审核人', detailData.value.auditor || '-'],
    ['审核时间', detailData.value.auditTime || '-'],
    ['审核意见', detailData.value.comment || '-'],
    ['说明', detailData.value.description],
  ]

  const csv = ['字段,内容', ...rows.map(([label, value]) => `${label},${value}`)].join('\n')
  const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `alarm-audit-${detailData.value.id}.csv`
  link.click()
  URL.revokeObjectURL(url)
  ElMessage.success('导出成功')
}

const printDetail = () => {
  window.print()
}

const submitAudit = async () => {
  if (!detailData.value) return
  if (!isAdmin.value) {
    ElMessage.warning('当前账号没有审核权限')
    return
  }

  await ElMessageBox.confirm('确认提交当前审核结果吗？', '提交审核', {
    type: 'warning',
  })

  const success = auditStore.updateStatus(
    detailData.value.id,
    auditForm.status,
    currentUsername.value,
    auditForm.comment,
  )

  if (!success) {
    ElMessage.error('审核记录不存在')
    return
  }

  ElMessage.success('审核提交成功')
  router.push('/alarmAduit/alarmAduit')
}
</script>

<style scoped lang="scss">
.alarm-audit-detail {
  padding: 24px;
  background-color: var(--background-color, #f5f7fa);
  min-height: calc(100vh - 120px);
}

.page-title {
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid var(--primary-color, #409eff);

  h2 {
    margin: 0 0 8px;
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 24px;
    color: var(--text-color, #333);
  }

  p {
    margin: 0;
    color: #666;
  }
}

.action-buttons {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.role-alert,
.info-section {
  margin-bottom: 20px;
}

.card-header {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-color, #333);
}

.timeline-content h4 {
  margin: 0 0 6px;
}

.timeline-content p {
  margin: 0 0 4px;
  color: #666;
}

.timeline-user {
  font-size: 12px;
  color: #999;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 120px);
}

@media (max-width: 768px) {
  .alarm-audit-detail {
    padding: 16px;
  }

  .action-buttons {
    flex-direction: column;
  }
}

@media print {
  .action-buttons,
  .role-alert {
    display: none;
  }
}
</style>
