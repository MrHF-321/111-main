<template>
  <div class="control-settings-page">
    <div class="page-header">
      <div>
        <h2>控制系统设置</h2>
        <p>管理联动规则、控制策略、系统参数和设备台账，保证报警联控策略可追踪。</p>
      </div>
    </div>

    <el-card shadow="never" class="content-card">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="联动规则" name="linkage">
          <div class="tab-toolbar">
            <span class="section-title">联动规则列表</span>
            <div class="toolbar-actions">
              <el-button @click="resetLinkages">重置</el-button>
              <el-button type="primary" @click="openLinkageDialog()">新增联动</el-button>
            </div>
          </div>
          <el-table :data="linkageList" stripe>
            <el-table-column prop="id" label="编号" width="90" />
            <el-table-column prop="name" label="联动名称" min-width="180" />
            <el-table-column prop="trigger" label="触发条件" min-width="220" />
            <el-table-column prop="action" label="执行动作" min-width="220" />
            <el-table-column prop="status" label="启用" width="90">
              <template #default="{ row }">
                <el-switch v-model="row.status" @change="saveData" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="180" fixed="right">
              <template #default="{ row }">
                <el-button text type="primary" @click="openLinkageDialog(row)">编辑</el-button>
                <el-button text type="danger" @click="removeLinkage(row.id)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="控制策略" name="strategy">
          <div class="tab-toolbar">
            <span class="section-title">控制策略列表</span>
            <div class="toolbar-actions">
              <el-button @click="resetStrategies">重置</el-button>
              <el-button type="primary" @click="openStrategyDialog()">新增策略</el-button>
            </div>
          </div>
          <el-table :data="strategyList" stripe>
            <el-table-column prop="id" label="编号" width="90" />
            <el-table-column prop="name" label="策略名称" min-width="180" />
            <el-table-column prop="type" label="策略类型" min-width="180" />
            <el-table-column prop="priority" label="优先级" width="90" />
            <el-table-column prop="status" label="启用" width="90">
              <template #default="{ row }">
                <el-switch v-model="row.status" @change="saveData" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="180" fixed="right">
              <template #default="{ row }">
                <el-button text type="primary" @click="openStrategyDialog(row)">编辑</el-button>
                <el-button text type="danger" @click="removeStrategy(row.id)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="系统参数" name="system">
          <el-form :model="systemForm" label-width="140px" class="form-block">
            <el-form-item label="运行模式">
              <el-radio-group v-model="systemForm.runMode">
                <el-radio label="auto">自动</el-radio>
                <el-radio label="manual">手动</el-radio>
                <el-radio label="semi-auto">半自动</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="采集间隔">
              <el-input-number v-model="systemForm.collectInterval" :min="1" :max="60" />
              <span class="suffix-text">秒</span>
            </el-form-item>
            <el-form-item label="数据保存周期">
              <el-input-number v-model="systemForm.savePeriod" :min="1" :max="365" />
              <span class="suffix-text">天</span>
            </el-form-item>
            <el-form-item label="日志级别">
              <el-select v-model="systemForm.logLevel">
                <el-option label="DEBUG" value="debug" />
                <el-option label="INFO" value="info" />
                <el-option label="WARN" value="warn" />
                <el-option label="ERROR" value="error" />
              </el-select>
            </el-form-item>
            <el-form-item label="调试模式">
              <el-switch v-model="systemForm.debugMode" />
            </el-form-item>
            <el-form-item label="系统日志">
              <el-switch v-model="systemForm.systemLog" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveData">保存参数</el-button>
              <el-button @click="resetSystemForm">恢复默认</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="设备管理" name="device">
          <div class="tab-toolbar">
            <span class="section-title">设备台账</span>
            <div class="toolbar-actions">
              <el-button @click="resetDevices">重置</el-button>
              <el-button type="primary" @click="openDeviceDialog()">新增设备</el-button>
            </div>
          </div>
          <el-table :data="deviceList" stripe>
            <el-table-column prop="id" label="编号" width="90" />
            <el-table-column prop="name" label="设备名称" min-width="180" />
            <el-table-column prop="type" label="设备类型" min-width="140" />
            <el-table-column prop="ip" label="IP 地址" width="160" />
            <el-table-column prop="status" label="状态" width="110">
              <template #default="{ row }">
                <el-tag :type="row.status === 'online' ? 'success' : 'danger'">
                  {{ row.status === 'online' ? '在线' : '离线' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="240" fixed="right">
              <template #default="{ row }">
                <el-button text type="primary" @click="openDeviceDialog(row)">编辑</el-button>
                <el-button text type="warning" @click="restartDevice(row)">重启</el-button>
                <el-button text type="danger" @click="removeDevice(row.id)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog v-model="linkageDialogVisible" :title="editingLinkageId ? '编辑联动规则' : '新增联动规则'" width="520px">
      <el-form :model="linkageForm" label-width="88px">
        <el-form-item label="联动名称">
          <el-input v-model="linkageForm.name" placeholder="请输入联动名称" />
        </el-form-item>
        <el-form-item label="触发条件">
          <el-input v-model="linkageForm.trigger" placeholder="请输入触发条件" />
        </el-form-item>
        <el-form-item label="执行动作">
          <el-input v-model="linkageForm.action" placeholder="请输入执行动作" />
        </el-form-item>
        <el-form-item label="启用状态">
          <el-switch v-model="linkageForm.status" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="linkageDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveLinkage">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="strategyDialogVisible" :title="editingStrategyId ? '编辑控制策略' : '新增控制策略'" width="520px">
      <el-form :model="strategyForm" label-width="88px">
        <el-form-item label="策略名称">
          <el-input v-model="strategyForm.name" placeholder="请输入策略名称" />
        </el-form-item>
        <el-form-item label="策略类型">
          <el-input v-model="strategyForm.type" placeholder="请输入策略类型" />
        </el-form-item>
        <el-form-item label="优先级">
          <el-input-number v-model="strategyForm.priority" :min="1" :max="10" />
        </el-form-item>
        <el-form-item label="启用状态">
          <el-switch v-model="strategyForm.status" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="strategyDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveStrategy">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="deviceDialogVisible" :title="editingDeviceId ? '编辑设备' : '新增设备'" width="520px">
      <el-form :model="deviceForm" label-width="88px">
        <el-form-item label="设备名称">
          <el-input v-model="deviceForm.name" placeholder="请输入设备名称" />
        </el-form-item>
        <el-form-item label="设备类型">
          <el-input v-model="deviceForm.type" placeholder="请输入设备类型" />
        </el-form-item>
        <el-form-item label="IP 地址">
          <el-input v-model="deviceForm.ip" placeholder="请输入设备 IP" />
        </el-form-item>
        <el-form-item label="设备状态">
          <el-radio-group v-model="deviceForm.status">
            <el-radio label="online">在线</el-radio>
            <el-radio label="offline">离线</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="deviceDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveDevice">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

interface LinkageItem {
  id: number
  name: string
  trigger: string
  action: string
  status: boolean
}

interface StrategyItem {
  id: number
  name: string
  type: string
  priority: number
  status: boolean
}

interface DeviceItem {
  id: number
  name: string
  type: string
  ip: string
  status: 'online' | 'offline'
}

interface SystemForm {
  runMode: 'auto' | 'manual' | 'semi-auto'
  collectInterval: number
  savePeriod: number
  logLevel: 'debug' | 'info' | 'warn' | 'error'
  debugMode: boolean
  systemLog: boolean
}

const linkageKey = 'controlLinkageList'
const strategyKey = 'controlStrategyList'
const deviceKey = 'controlDeviceList'
const systemKey = 'controlSystemForm'

const defaultLinkages: LinkageItem[] = [
  { id: 1, name: '高温超限启动排风', trigger: '温度 > 85℃ 持续 30 秒', action: '启动排风机并声光提醒', status: true },
  { id: 2, name: '母管低压切换备用机组', trigger: '压力 < 0.55MPa', action: '切换空压站备用机组', status: true },
  { id: 3, name: '仓储高湿启动除湿机', trigger: '湿度 > 75% 持续 5 分钟', action: '启动除湿设备并通知值班员', status: false }
]

const defaultStrategies: StrategyItem[] = [
  { id: 1, name: '紧急报警联锁优先', type: '联锁策略', priority: 1, status: true },
  { id: 2, name: '能耗波动平滑控制', type: '调节策略', priority: 2, status: true },
  { id: 3, name: '夜间值守降噪策略', type: '通知策略', priority: 3, status: true }
]

const defaultDevices: DeviceItem[] = [
  { id: 1, name: '车间温度传感器 A1', type: '传感器', ip: '192.168.10.21', status: 'online' },
  { id: 2, name: '空压站 PLC-02', type: '控制器', ip: '192.168.10.33', status: 'online' },
  { id: 3, name: '仓储除湿机 D3', type: '执行器', ip: '192.168.10.45', status: 'offline' }
]

const defaultSystemForm: SystemForm = {
  runMode: 'auto',
  collectInterval: 5,
  savePeriod: 90,
  logLevel: 'info',
  debugMode: false,
  systemLog: true
}

const activeTab = ref('linkage')
const linkageList = ref<LinkageItem[]>(JSON.parse(localStorage.getItem(linkageKey) || JSON.stringify(defaultLinkages)))
const strategyList = ref<StrategyItem[]>(JSON.parse(localStorage.getItem(strategyKey) || JSON.stringify(defaultStrategies)))
const deviceList = ref<DeviceItem[]>(JSON.parse(localStorage.getItem(deviceKey) || JSON.stringify(defaultDevices)))
const systemForm = ref<SystemForm>(JSON.parse(localStorage.getItem(systemKey) || JSON.stringify(defaultSystemForm)))

const linkageDialogVisible = ref(false)
const strategyDialogVisible = ref(false)
const deviceDialogVisible = ref(false)
const editingLinkageId = ref<number | null>(null)
const editingStrategyId = ref<number | null>(null)
const editingDeviceId = ref<number | null>(null)

const linkageForm = ref<LinkageItem>({ id: 0, name: '', trigger: '', action: '', status: true })
const strategyForm = ref<StrategyItem>({ id: 0, name: '', type: '', priority: 1, status: true })
const deviceForm = ref<DeviceItem>({ id: 0, name: '', type: '', ip: '', status: 'online' })

const saveData = () => {
  localStorage.setItem(linkageKey, JSON.stringify(linkageList.value))
  localStorage.setItem(strategyKey, JSON.stringify(strategyList.value))
  localStorage.setItem(deviceKey, JSON.stringify(deviceList.value))
  localStorage.setItem(systemKey, JSON.stringify(systemForm.value))
  ElMessage.success('配置已保存')
}

const resetLinkages = () => {
  linkageList.value = JSON.parse(JSON.stringify(defaultLinkages))
  saveData()
}

const resetStrategies = () => {
  strategyList.value = JSON.parse(JSON.stringify(defaultStrategies))
  saveData()
}

const resetDevices = () => {
  deviceList.value = JSON.parse(JSON.stringify(defaultDevices))
  saveData()
}

const resetSystemForm = () => {
  systemForm.value = { ...defaultSystemForm }
  saveData()
}

const openLinkageDialog = (row?: LinkageItem) => {
  editingLinkageId.value = row?.id ?? null
  linkageForm.value = row ? { ...row } : { id: 0, name: '', trigger: '', action: '', status: true }
  linkageDialogVisible.value = true
}

const saveLinkage = () => {
  if (!linkageForm.value.name || !linkageForm.value.trigger || !linkageForm.value.action) {
    ElMessage.warning('请补全联动规则信息')
    return
  }
  if (editingLinkageId.value) {
    const index = linkageList.value.findIndex((item) => item.id === editingLinkageId.value)
    if (index !== -1) linkageList.value[index] = { ...linkageForm.value, id: editingLinkageId.value }
  } else {
    linkageList.value.push({
      ...linkageForm.value,
      id: Math.max(...linkageList.value.map((item) => item.id), 0) + 1
    })
  }
  linkageDialogVisible.value = false
  saveData()
}

const removeLinkage = async (id: number) => {
  await ElMessageBox.confirm('确定要删除该联动规则吗？', '操作确认', { type: 'warning' })
  linkageList.value = linkageList.value.filter((item) => item.id !== id)
  saveData()
}

const openStrategyDialog = (row?: StrategyItem) => {
  editingStrategyId.value = row?.id ?? null
  strategyForm.value = row ? { ...row } : { id: 0, name: '', type: '', priority: 1, status: true }
  strategyDialogVisible.value = true
}

const saveStrategy = () => {
  if (!strategyForm.value.name || !strategyForm.value.type) {
    ElMessage.warning('请补全控制策略信息')
    return
  }
  if (editingStrategyId.value) {
    const index = strategyList.value.findIndex((item) => item.id === editingStrategyId.value)
    if (index !== -1) strategyList.value[index] = { ...strategyForm.value, id: editingStrategyId.value }
  } else {
    strategyList.value.push({
      ...strategyForm.value,
      id: Math.max(...strategyList.value.map((item) => item.id), 0) + 1
    })
  }
  strategyDialogVisible.value = false
  saveData()
}

const removeStrategy = async (id: number) => {
  await ElMessageBox.confirm('确定要删除该控制策略吗？', '操作确认', { type: 'warning' })
  strategyList.value = strategyList.value.filter((item) => item.id !== id)
  saveData()
}

const openDeviceDialog = (row?: DeviceItem) => {
  editingDeviceId.value = row?.id ?? null
  deviceForm.value = row ? { ...row } : { id: 0, name: '', type: '', ip: '', status: 'online' }
  deviceDialogVisible.value = true
}

const saveDevice = () => {
  if (!deviceForm.value.name || !deviceForm.value.type || !deviceForm.value.ip) {
    ElMessage.warning('请补全设备信息')
    return
  }
  if (editingDeviceId.value) {
    const index = deviceList.value.findIndex((item) => item.id === editingDeviceId.value)
    if (index !== -1) deviceList.value[index] = { ...deviceForm.value, id: editingDeviceId.value }
  } else {
    deviceList.value.push({
      ...deviceForm.value,
      id: Math.max(...deviceList.value.map((item) => item.id), 0) + 1
    })
  }
  deviceDialogVisible.value = false
  saveData()
}

const removeDevice = async (id: number) => {
  await ElMessageBox.confirm('确定要删除该设备吗？', '操作确认', { type: 'warning' })
  deviceList.value = deviceList.value.filter((item) => item.id !== id)
  saveData()
}

const restartDevice = (row: DeviceItem) => {
  ElMessage.success(`已下发设备 ${row.name} 的重启指令`)
}
</script>

<style scoped lang="scss">
.control-settings-page {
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

.content-card {
  border-radius: 16px;
}

.tab-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
}

.toolbar-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-color);
}

.form-block {
  max-width: 720px;
  padding-top: 12px;
}

.suffix-text {
  margin-left: 10px;
  color: var(--el-text-color-secondary);
}

@media (max-width: 768px) {
  .control-settings-page {
    padding: 16px;
  }

  .tab-toolbar {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
