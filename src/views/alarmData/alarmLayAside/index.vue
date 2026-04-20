<template>
  <div class="alarm-lay-aside">
    <div class="page-title">
      <h2>报警搁置台账</h2>
      <p>记录已搁置的报警，并跟踪搁置原因和恢复时间。</p>
    </div>

    <div class="action-buttons">
      <el-button type="primary" @click="openAddDialog">新增搁置</el-button>
      <el-button type="info" @click="exportList">导出台账</el-button>
    </div>

    <div class="table-card">
      <el-table :data="records" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="报警名称" width="180" />
        <el-table-column prop="dataPointName" label="数据点" width="180" />
        <el-table-column prop="reason" label="搁置原因" />
        <el-table-column prop="applicant" label="申请人" width="120" />
        <el-table-column prop="applyTime" label="申请时间" width="180" />
        <el-table-column prop="status" label="状态" width="120">
          <template #default="scope"><el-tag :type="scope.row.status === '生效中' ? 'warning' : 'success'">{{ scope.row.status }}</el-tag></template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template #default="scope">
            <el-button size="small" type="primary" text @click="viewDetails(scope.row)">查看</el-button>
            <el-button size="small" type="danger" text @click="cancelLayAside(scope.row)">取消搁置</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" title="新增报警搁置" width="620px">
      <el-form :model="formData" label-width="120px">
        <el-form-item label="报警名称"><el-input v-model="formData.name" placeholder="请输入报警名称" /></el-form-item>
        <el-form-item label="数据点"><el-input v-model="formData.dataPointName" placeholder="请输入数据点名称" /></el-form-item>
        <el-form-item label="搁置原因"><el-input v-model="formData.reason" type="textarea" :rows="4" placeholder="请输入搁置原因" /></el-form-item>
        <el-form-item label="申请人"><el-input v-model="formData.applicant" placeholder="请输入申请人" /></el-form-item>
      </el-form>
      <template #footer><span class="dialog-footer"><el-button @click="dialogVisible = false">取消</el-button><el-button type="primary" @click="saveRecord">保存</el-button></span></template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'

type AsideRecord = { id: number; name: string; dataPointName: string; reason: string; applicant: string; applyTime: string; status: string }

const router = useRouter()
const dialogVisible = ref(false)
const formData = ref<AsideRecord>({ id: 0, name: '', dataPointName: '', reason: '', applicant: '', applyTime: '', status: '生效中' })
const records = ref<AsideRecord[]>([
  { id: 1, name: '温度超限报警', dataPointName: '温度传感器 1', reason: '设备检修期间临时屏蔽。', applicant: '张三', applyTime: '2026-03-04 09:00:00', status: '生效中' },
  { id: 2, name: '压力异常报警', dataPointName: '压力传感器 2', reason: '工艺切换，短时允许波动。', applicant: '李四', applyTime: '2026-03-03 16:20:00', status: '已取消' },
])

const openAddDialog = () => {
  formData.value = { id: 0, name: '', dataPointName: '', reason: '', applicant: '', applyTime: '', status: '生效中' }
  dialogVisible.value = true
}
const saveRecord = () => {
  if (!formData.value.name || !formData.value.reason || !formData.value.applicant) { ElMessage.error('请完整填写搁置信息'); return }
  records.value.unshift({ ...formData.value, id: Math.max(0, ...records.value.map((item) => item.id)) + 1, applyTime: new Date().toISOString().slice(0, 19).replace('T', ' ') })
  dialogVisible.value = false
  ElMessage.success('保存成功')
}
const viewDetails = (row: AsideRecord) => { router.push({ path: '/alarmData/alarmLayAsideDetails', query: { id: String(row.id) } }) }
const cancelLayAside = (row: AsideRecord) => { row.status = '已取消'; ElMessage.success('已取消搁置') }
const exportList = () => ElMessage.success('导出成功')
</script>

<style scoped lang="scss">
.alarm-lay-aside { padding: 24px; background: var(--background-color); min-height: calc(100vh - 120px); }
.page-title { margin-bottom: 24px; h2 { margin: 0 0 8px; color: var(--text-color); font-size: 22px; } p { margin: 0; color: var(--muted-text-color); } }
.action-buttons, .dialog-footer { display: flex; gap: 16px; margin-bottom: 24px; flex-wrap: wrap; }
.table-card { background: var(--content-bg); border: 1px solid var(--border-color); border-radius: 12px; overflow: hidden; }
.dialog-footer { justify-content: flex-end; margin-bottom: 0; }
</style>
