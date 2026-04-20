<template>
  <div class="alarm-details">
    <div class="page-title">
      <h2>报警搁置详情</h2>
      <p>查看报警搁置的详细信息、处理过程和趋势记录。</p>
    </div>

    <div class="basic-info">
      <el-card>
        <template #header><div class="card-header"><span>基础信息</span><el-button size="small" type="primary" @click="editAlarm">编辑</el-button></div></template>
        <el-descriptions :column="3" border>
          <el-descriptions-item label="报警ID">{{ alarmDetails.id }}</el-descriptions-item>
          <el-descriptions-item label="报警名称">{{ alarmDetails.name }}</el-descriptions-item>
          <el-descriptions-item label="关联数据点">{{ alarmDetails.dataPointName }}</el-descriptions-item>
          <el-descriptions-item label="触发值">{{ alarmDetails.value }}</el-descriptions-item>
          <el-descriptions-item label="阈值">{{ alarmDetails.threshold }}</el-descriptions-item>
          <el-descriptions-item label="报警级别"><el-tag :type="getLevelColor(alarmDetails.level)">{{ getLevelText(alarmDetails.level) }}</el-tag></el-descriptions-item>
          <el-descriptions-item label="报警时间">{{ alarmDetails.createTime }}</el-descriptions-item>
          <el-descriptions-item label="确认时间">{{ alarmDetails.confirmTime }}</el-descriptions-item>
          <el-descriptions-item label="处理时间">{{ alarmDetails.processTime }}</el-descriptions-item>
          <el-descriptions-item label="状态"><el-tag :type="getStatusColor(alarmDetails.status)">{{ getStatusText(alarmDetails.status) }}</el-tag></el-descriptions-item>
          <el-descriptions-item label="确认人">{{ alarmDetails.confirmer }}</el-descriptions-item>
          <el-descriptions-item label="处理人">{{ alarmDetails.processor }}</el-descriptions-item>
          <el-descriptions-item label="描述" :span="3">{{ alarmDetails.description }}</el-descriptions-item>
        </el-descriptions>
      </el-card>
    </div>

    <div class="history-record">
      <el-card>
        <template #header><div class="card-header"><span>历史记录</span></div></template>
        <el-timeline>
          <el-timeline-item v-for="(item, index) in historyRecords" :key="index" :timestamp="item.time" :type="item.type">
            <div class="timeline-content">
              <h4>{{ item.title }}</h4>
              <p>{{ item.content }}</p>
              <p class="timeline-user">{{ item.user }}</p>
            </div>
          </el-timeline-item>
        </el-timeline>
      </el-card>
    </div>

    <div class="process-record">
      <el-card>
        <template #header><div class="card-header"><span>处理记录</span><el-button size="small" type="primary" @click="addProcessRecord">新增处理记录</el-button></div></template>
        <el-table :data="processRecords" style="width: 100%">
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="content" label="处理内容" />
          <el-table-column prop="processor" label="处理人" width="120" />
          <el-table-column prop="processTime" label="处理时间" width="180" />
          <el-table-column label="操作" width="100"><template #default="scope"><el-button size="small" type="primary" text @click="viewProcessRecord(scope.row)">查看</el-button></template></el-table-column>
        </el-table>
      </el-card>
    </div>

    <div class="action-buttons">
      <el-button type="primary" @click="confirmAlarm">确认报警</el-button>
      <el-button type="success" @click="processAlarm">处理报警</el-button>
      <el-button type="info" @click="exportAlarm">导出</el-button>
      <el-button type="warning" @click="sendNotification">发送通知</el-button>
    </div>

    <el-dialog v-model="editDialogVisible" title="编辑报警" width="620px">
      <el-form :model="editForm" label-width="120px">
        <el-form-item label="报警名称"><el-input v-model="editForm.name" /></el-form-item>
        <el-form-item label="报警级别">
          <el-select v-model="editForm.level">
            <el-option label="紧急" value="emergency" />
            <el-option label="严重" value="serious" />
            <el-option label="警告" value="warning" />
            <el-option label="提示" value="notice" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述"><el-input v-model="editForm.description" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer><span class="dialog-footer"><el-button @click="editDialogVisible = false">取消</el-button><el-button type="primary" @click="saveEdit">保存</el-button></span></template>
    </el-dialog>

    <el-dialog v-model="addProcessDialogVisible" title="新增处理记录" width="620px">
      <el-form :model="processForm" label-width="120px">
        <el-form-item label="处理内容"><el-input v-model="processForm.content" type="textarea" :rows="5" /></el-form-item>
        <el-form-item label="处理人"><el-input v-model="processForm.processor" /></el-form-item>
      </el-form>
      <template #footer><span class="dialog-footer"><el-button @click="addProcessDialogVisible = false">取消</el-button><el-button type="primary" @click="saveProcessRecord">保存</el-button></span></template>
    </el-dialog>

    <el-dialog v-model="viewProcessDialogVisible" title="处理记录详情" width="620px">
      <el-form :model="viewProcessForm" label-width="120px">
        <el-form-item label="记录ID"><el-input :value="viewProcessForm.id" disabled /></el-form-item>
        <el-form-item label="处理内容"><el-input :value="viewProcessForm.content" type="textarea" :rows="5" disabled /></el-form-item>
        <el-form-item label="处理人"><el-input :value="viewProcessForm.processor" disabled /></el-form-item>
        <el-form-item label="处理时间"><el-input :value="viewProcessForm.processTime" disabled /></el-form-item>
      </el-form>
      <template #footer><span class="dialog-footer"><el-button @click="viewProcessDialogVisible = false">关闭</el-button></span></template>
    </el-dialog>

    <el-dialog v-model="notificationDialogVisible" title="发送通知" width="620px">
      <el-form :model="notificationForm" label-width="120px">
        <el-form-item label="通知方式">
          <el-checkbox-group v-model="notificationForm.methods">
            <el-checkbox label="邮件" />
            <el-checkbox label="短信" />
            <el-checkbox label="系统通知" />
            <el-checkbox label="微信" />
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="接收人"><el-input v-model="notificationForm.receivers" placeholder="多个接收人请用英文逗号分隔" /></el-form-item>
        <el-form-item label="通知内容"><el-input v-model="notificationForm.content" type="textarea" :rows="5" /></el-form-item>
      </el-form>
      <template #footer><span class="dialog-footer"><el-button @click="notificationDialogVisible = false">取消</el-button><el-button type="primary" @click="sendNotificationConfirm">发送</el-button></span></template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const alarmDetails = ref({
  id: 1,
  name: '温度超限报警',
  dataPointName: '温度传感器 1',
  value: '32.5°C',
  threshold: '30°C',
  level: 'emergency',
  createTime: '2026-03-04 10:15:00',
  confirmTime: '2026-03-04 10:18:00',
  processTime: '2026-03-04 10:35:00',
  status: 'processed',
  confirmer: '张三',
  processor: '李四',
  description: '设备检修期间临时搁置。',
})

const historyRecords = ref([
  { time: '2026-03-04 10:15:00', type: 'danger', title: '报警触发', content: '温度超过阈值。', user: '系统' },
  { time: '2026-03-04 10:18:00', type: 'warning', title: '报警确认', content: '值班员确认报警。', user: '张三' },
  { time: '2026-03-04 10:20:00', type: 'primary', title: '执行搁置', content: '检修期间申请搁置。', user: '李四' },
])

const processRecords = ref([
  { id: 1, content: '现场检查并确认设备处于检修状态。', processor: '李四', processTime: '2026-03-04 10:22:00' },
  { id: 2, content: '完成搁置审批，等待恢复。', processor: '王五', processTime: '2026-03-04 10:35:00' },
])

const editDialogVisible = ref(false)
const addProcessDialogVisible = ref(false)
const viewProcessDialogVisible = ref(false)
const notificationDialogVisible = ref(false)

const editForm = ref({ name: alarmDetails.value.name, level: alarmDetails.value.level, description: alarmDetails.value.description })
const processForm = ref({ content: '', processor: '' })
const viewProcessForm = ref({ id: 0, content: '', processor: '', processTime: '' })
const notificationForm = ref({ methods: ['系统通知'], receivers: '', content: '' })

const getLevelColor = (level: string) => ({ emergency: 'danger', serious: 'warning', warning: 'primary', notice: 'info' }[level] ?? 'info')
const getLevelText = (level: string) => ({ emergency: '紧急', serious: '严重', warning: '警告', notice: '提示' }[level] ?? level)
const getStatusColor = (status: string) => ({ processed: 'success', confirmed: 'warning', unconfirmed: 'danger' }[status] ?? 'info')
const getStatusText = (status: string) => ({ processed: '已处理', confirmed: '已确认', unconfirmed: '未确认' }[status] ?? status)

const editAlarm = () => { editDialogVisible.value = true }
const saveEdit = () => { alarmDetails.value.name = editForm.value.name; alarmDetails.value.level = editForm.value.level; alarmDetails.value.description = editForm.value.description; editDialogVisible.value = false; ElMessage.success('保存成功') }
const addProcessRecord = () => { processForm.value = { content: '', processor: '' }; addProcessDialogVisible.value = true }
const saveProcessRecord = () => {
  if (!processForm.value.content || !processForm.value.processor) { ElMessage.error('请完整填写处理记录'); return }
  processRecords.value.unshift({ id: Math.max(0, ...processRecords.value.map((item) => item.id)) + 1, content: processForm.value.content, processor: processForm.value.processor, processTime: new Date().toISOString().slice(0, 19).replace('T', ' ') })
  addProcessDialogVisible.value = false
  ElMessage.success('新增成功')
}
const viewProcessRecord = (row: { id: number; content: string; processor: string; processTime: string }) => { viewProcessForm.value = { ...row }; viewProcessDialogVisible.value = true }
const confirmAlarm = () => { alarmDetails.value.status = 'confirmed'; ElMessage.success('确认成功') }
const processAlarm = () => { alarmDetails.value.status = 'processed'; ElMessage.success('处理成功') }
const exportAlarm = () => ElMessage.success('导出成功')
const sendNotification = () => { notificationForm.value.content = `报警名称：${alarmDetails.value.name}\n当前状态：${getStatusText(alarmDetails.value.status)}`; notificationDialogVisible.value = true }
const sendNotificationConfirm = () => { notificationDialogVisible.value = false; ElMessage.success('通知已发送') }
</script>

<style scoped lang="scss">
.alarm-details { padding: 24px; background: var(--background-color); min-height: calc(100vh - 120px); }
.page-title { margin-bottom: 24px; h2 { margin: 0 0 8px; color: var(--text-color); font-size: 22px; } p { margin: 0; color: var(--muted-text-color); } }
.basic-info, .history-record, .process-record { margin-bottom: 24px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.timeline-content h4 { margin: 0 0 6px; }.timeline-content p { margin: 0 0 4px; }.timeline-user { color: var(--muted-text-color); }
.action-buttons, .dialog-footer { display: flex; gap: 16px; flex-wrap: wrap; }.action-buttons { margin-bottom: 24px; }
.dialog-footer { justify-content: flex-end; }
</style>
