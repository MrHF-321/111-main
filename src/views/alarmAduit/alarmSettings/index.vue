<template>
  <div class="alarm-settings-page">
    <div class="page-header">
      <div>
        <h2>报警设置</h2>
        <p>维护报警规则、通知方式和高级策略，统一管理报警配置基线。</p>
      </div>
    </div>

    <el-card shadow="never" class="settings-card">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="规则管理" name="rules">
          <div class="tab-toolbar">
            <span class="section-title">报警规则列表</span>
            <el-button type="primary" @click="openRuleDialog()">新增规则</el-button>
          </div>
          <el-table :data="ruleList" stripe>
            <el-table-column prop="id" label="编号" width="90" />
            <el-table-column prop="name" label="规则名称" min-width="180" />
            <el-table-column prop="condition" label="触发条件" min-width="220" />
            <el-table-column prop="level" label="报警等级" width="110">
              <template #default="{ row }">
                <el-tag :type="levelTagType[row.level]">{{ levelText[row.level] }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="启用" width="100">
              <template #default="{ row }">
                <el-switch v-model="row.status" @change="saveAll" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="180" fixed="right">
              <template #default="{ row }">
                <el-button text type="primary" @click="openRuleDialog(row)">编辑</el-button>
                <el-button text type="danger" @click="removeRule(row.id)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="通知配置" name="notification">
          <el-form :model="notificationForm" label-width="110px" class="form-block">
            <el-form-item label="邮件通知">
              <el-switch v-model="notificationForm.emailEnabled" />
            </el-form-item>
            <el-form-item v-if="notificationForm.emailEnabled" label="通知邮箱">
              <el-input v-model="notificationForm.email" placeholder="请输入通知邮箱" />
            </el-form-item>
            <el-form-item label="短信通知">
              <el-switch v-model="notificationForm.smsEnabled" />
            </el-form-item>
            <el-form-item v-if="notificationForm.smsEnabled" label="通知手机号">
              <el-input v-model="notificationForm.phone" placeholder="请输入通知手机号" />
            </el-form-item>
            <el-form-item label="企业微信">
              <el-switch v-model="notificationForm.wechatEnabled" />
            </el-form-item>
            <el-form-item label="APP 推送">
              <el-switch v-model="notificationForm.appEnabled" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveNotification">保存通知配置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="高级策略" name="advanced">
          <el-form :model="advancedForm" label-width="150px" class="form-block">
            <el-form-item label="报警延时确认">
              <el-input-number v-model="advancedForm.delay" :min="0" :max="300" />
              <span class="suffix-text">秒</span>
            </el-form-item>
            <el-form-item label="启用报警抑制">
              <el-switch v-model="advancedForm.suppressionEnabled" />
            </el-form-item>
            <el-form-item v-if="advancedForm.suppressionEnabled" label="抑制时间窗口">
              <el-input-number v-model="advancedForm.suppressionTime" :min="10" :max="3600" />
              <span class="suffix-text">秒</span>
            </el-form-item>
            <el-form-item label="自动确认关闭">
              <el-switch v-model="advancedForm.autoConfirmEnabled" />
            </el-form-item>
            <el-form-item v-if="advancedForm.autoConfirmEnabled" label="自动确认时长">
              <el-input-number v-model="advancedForm.autoConfirmTime" :min="60" :max="86400" />
              <span class="suffix-text">秒</span>
            </el-form-item>
            <el-form-item label="启用升级策略">
              <el-switch v-model="advancedForm.escalationEnabled" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveAdvanced">保存高级策略</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog v-model="ruleDialogVisible" :title="editingRuleId ? '编辑报警规则' : '新增报警规则'" width="520px">
      <el-form :model="ruleForm" label-width="88px">
        <el-form-item label="规则名称">
          <el-input v-model="ruleForm.name" placeholder="请输入规则名称" />
        </el-form-item>
        <el-form-item label="触发条件">
          <el-input v-model="ruleForm.condition" placeholder="请输入触发条件" />
        </el-form-item>
        <el-form-item label="报警等级">
          <el-select v-model="ruleForm.level" placeholder="请选择报警等级">
            <el-option label="紧急" value="emergency" />
            <el-option label="严重" value="serious" />
            <el-option label="一般" value="warning" />
            <el-option label="提示" value="notice" />
          </el-select>
        </el-form-item>
        <el-form-item label="启用状态">
          <el-switch v-model="ruleForm.status" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="ruleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveRule">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

type AlarmLevel = 'emergency' | 'serious' | 'warning' | 'notice'

interface RuleItem {
  id: number
  name: string
  condition: string
  level: AlarmLevel
  status: boolean
}

interface NotificationForm {
  emailEnabled: boolean
  email: string
  smsEnabled: boolean
  phone: string
  wechatEnabled: boolean
  appEnabled: boolean
}

interface AdvancedForm {
  delay: number
  suppressionEnabled: boolean
  suppressionTime: number
  autoConfirmEnabled: boolean
  autoConfirmTime: number
  escalationEnabled: boolean
}

const ruleKey = 'alarmSettingsRuleList'
const notificationKey = 'alarmSettingsNotification'
const advancedKey = 'alarmSettingsAdvanced'

const defaultRules: RuleItem[] = [
  { id: 1, name: '反应釜高温越限', condition: '温度 > 85℃ 持续 30 秒', level: 'emergency', status: true },
  { id: 2, name: '仓储湿度偏高', condition: '湿度 > 75% 持续 5 分钟', level: 'serious', status: true },
  { id: 3, name: '空压母管压力偏低', condition: '压力 < 0.55MPa', level: 'warning', status: true },
  { id: 4, name: '循环水流量提醒', condition: '流量 < 8m³/h', level: 'notice', status: false }
]

const defaultNotification: NotificationForm = {
  emailEnabled: true,
  email: 'ops@example.com',
  smsEnabled: true,
  phone: '13800138000',
  wechatEnabled: true,
  appEnabled: true
}

const defaultAdvanced: AdvancedForm = {
  delay: 15,
  suppressionEnabled: true,
  suppressionTime: 120,
  autoConfirmEnabled: false,
  autoConfirmTime: 900,
  escalationEnabled: true
}

const activeTab = ref('rules')
const ruleList = ref<RuleItem[]>(JSON.parse(localStorage.getItem(ruleKey) || JSON.stringify(defaultRules)))
const notificationForm = ref<NotificationForm>(
  JSON.parse(localStorage.getItem(notificationKey) || JSON.stringify(defaultNotification))
)
const advancedForm = ref<AdvancedForm>(JSON.parse(localStorage.getItem(advancedKey) || JSON.stringify(defaultAdvanced)))

const ruleDialogVisible = ref(false)
const editingRuleId = ref<number | null>(null)
const ruleForm = ref<RuleItem>({
  id: 0,
  name: '',
  condition: '',
  level: 'warning',
  status: true
})

const levelText: Record<AlarmLevel, string> = {
  emergency: '紧急',
  serious: '严重',
  warning: '一般',
  notice: '提示'
}

const levelTagType: Record<AlarmLevel, 'danger' | 'warning' | 'info' | 'success'> = {
  emergency: 'danger',
  serious: 'warning',
  warning: 'info',
  notice: 'success'
}

const saveAll = () => {
  localStorage.setItem(ruleKey, JSON.stringify(ruleList.value))
  localStorage.setItem(notificationKey, JSON.stringify(notificationForm.value))
  localStorage.setItem(advancedKey, JSON.stringify(advancedForm.value))
}

const openRuleDialog = (row?: RuleItem) => {
  editingRuleId.value = row?.id ?? null
  ruleForm.value = row
    ? { ...row }
    : {
        id: 0,
        name: '',
        condition: '',
        level: 'warning',
        status: true
      }
  ruleDialogVisible.value = true
}

const saveRule = () => {
  if (!ruleForm.value.name || !ruleForm.value.condition) {
    ElMessage.warning('请补全规则信息')
    return
  }

  if (editingRuleId.value) {
    const index = ruleList.value.findIndex((item) => item.id === editingRuleId.value)
    if (index !== -1) ruleList.value[index] = { ...ruleForm.value, id: editingRuleId.value }
  } else {
    const nextId = Math.max(...ruleList.value.map((item) => item.id), 0) + 1
    ruleList.value.push({ ...ruleForm.value, id: nextId })
  }

  saveAll()
  ruleDialogVisible.value = false
  ElMessage.success('规则已保存')
}

const removeRule = async (id: number) => {
  await ElMessageBox.confirm('确定要删除该规则吗？', '操作确认', { type: 'warning' })
  ruleList.value = ruleList.value.filter((item) => item.id !== id)
  saveAll()
  ElMessage.success('规则已删除')
}

const saveNotification = () => {
  if (notificationForm.value.emailEnabled && !notificationForm.value.email) {
    ElMessage.warning('请填写通知邮箱')
    return
  }
  if (notificationForm.value.smsEnabled && !notificationForm.value.phone) {
    ElMessage.warning('请填写通知手机号')
    return
  }
  saveAll()
  ElMessage.success('通知配置已保存')
}

const saveAdvanced = () => {
  saveAll()
  ElMessage.success('高级策略已保存')
}
</script>

<style scoped lang="scss">
.alarm-settings-page {
  padding: 24px;
  min-height: calc(100vh - 120px);
  background: var(--background-color);
}

.page-header {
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

.settings-card {
  border-radius: 16px;
}

.tab-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-color);
}

.form-block {
  max-width: 680px;
  padding-top: 12px;
}

.suffix-text {
  margin-left: 10px;
  color: var(--el-text-color-secondary);
}

@media (max-width: 768px) {
  .alarm-settings-page {
    padding: 16px;
  }

  .tab-toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
}
</style>
