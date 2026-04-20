import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export type AuditStatus = 'pending' | 'approved' | 'rejected'
export type AlarmLevel = 'emergency' | 'serious' | 'warning' | 'notice'

export interface AuditItem {
  id: string
  alarmName: string
  area: string
  applicant: string
  applyTime: string
  level: AlarmLevel
  status: AuditStatus
  auditor: string
  auditTime: string
  description: string
  comment: string
}

const STORAGE_KEY = 'alarmAuditRecords'

const seedList: AuditItem[] = [
  {
    id: 'AUD-1001',
    alarmName: '反应釜高温报警',
    area: '生产车间',
    applicant: '张磊',
    applyTime: '2026-04-16 09:12:00',
    level: 'emergency',
    status: 'pending',
    auditor: '',
    auditTime: '',
    description: '夜班巡检发现高温报警持续超阈值，等待审核处理。',
    comment: '',
  },
  {
    id: 'AUD-1002',
    alarmName: '空压站压力波动',
    area: '动力区域',
    applicant: '王洁',
    applyTime: '2026-04-16 10:24:00',
    level: 'serious',
    status: 'approved',
    auditor: 'admin',
    auditTime: '2026-04-16 10:40:00',
    description: '压缩空气母管出现瞬时波动，需要人工确认联动策略。',
    comment: '已确认设备切换完成，审核通过。',
  },
  {
    id: 'AUD-1003',
    alarmName: '仓储温湿度偏高',
    area: '仓储区域',
    applicant: '刘洋',
    applyTime: '2026-04-15 18:33:00',
    level: 'warning',
    status: 'rejected',
    auditor: 'admin',
    auditTime: '2026-04-15 18:48:00',
    description: '仓储区传感器疑似误报，需要复核后再提交处理。',
    comment: '现场复测正常，本次审核驳回。',
  },
  {
    id: 'AUD-1004',
    alarmName: '办公区烟感瞬时触发',
    area: '办公区域',
    applicant: '赵敏',
    applyTime: '2026-04-14 14:05:00',
    level: 'notice',
    status: 'pending',
    auditor: '',
    auditTime: '',
    description: '办公区烟感出现瞬时报警，需确认是否进入异常台账。',
    comment: '',
  },
]

const loadRecords = (): AuditItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as AuditItem[]) : seedList
  } catch {
    return seedList
  }
}

const formatDateTime = () =>
  new Date().toLocaleString('zh-CN', {
    hour12: false,
  })

export const useAlarmAuditStore = defineStore('alarmAudit', () => {
  const records = ref<AuditItem[]>(loadRecords())

  const pendingCount = computed(() => records.value.filter((item) => item.status === 'pending').length)

  const persist = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records.value))
  }

  const getById = (id: string) => records.value.find((item) => item.id === id) ?? null

  const updateStatus = (id: string, status: AuditStatus, auditor: string, comment: string) => {
    const target = getById(id)
    if (!target) return false

    target.status = status
    target.auditor = auditor
    target.auditTime = formatDateTime()
    target.comment = comment.trim()
    persist()
    return true
  }

  const batchUpdateStatus = (ids: string[], status: AuditStatus, auditor: string, comment: string) => {
    const pendingIds = new Set(ids)
    let changed = 0

    records.value.forEach((item) => {
      if (!pendingIds.has(item.id) || item.status !== 'pending') return
      item.status = status
      item.auditor = auditor
      item.auditTime = formatDateTime()
      item.comment = comment
      changed += 1
    })

    if (changed > 0) {
      persist()
    }

    return changed
  }

  const createRecord = (payload: Omit<AuditItem, 'id' | 'applyTime' | 'status' | 'auditor' | 'auditTime' | 'comment'>) => {
    records.value.unshift({
      id: `AUD-${Date.now().toString().slice(-6)}`,
      alarmName: payload.alarmName,
      area: payload.area,
      applicant: payload.applicant,
      applyTime: formatDateTime(),
      level: payload.level,
      status: 'pending',
      auditor: '',
      auditTime: '',
      description: payload.description,
      comment: '',
    })
    persist()
  }

  return {
    records,
    pendingCount,
    getById,
    updateStatus,
    batchUpdateStatus,
    createRecord,
  }
})
