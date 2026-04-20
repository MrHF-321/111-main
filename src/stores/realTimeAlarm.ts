import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export type RealTimeAlarmLevel = 'emergency' | 'serious' | 'warning' | 'notice'
export type RealTimeAlarmStatus = 'unconfirmed' | 'confirmed' | 'processed'

export interface RealTimeAlarmItem {
  id: number
  name: string
  dataPointName: string
  deviceName: string
  value: string
  level: RealTimeAlarmLevel
  status: RealTimeAlarmStatus
  createTime: string
  description: string
}

export interface CreateRealTimeAlarmPayload {
  name: string
  dataPointName: string
  deviceName: string
  value: string
  level: RealTimeAlarmLevel
  description: string
}

const STORAGE_KEY = 'realTimeAlarmRecords'

const seedData: RealTimeAlarmItem[] = [
  {
    id: 1,
    name: '温度超限报警',
    dataPointName: '温度传感器 1',
    deviceName: '温度传感器 1',
    value: '32.5°C',
    level: 'emergency',
    status: 'unconfirmed',
    createTime: '2026-03-04 10:15:00',
    description: '温度超过安全阈值。',
  },
  {
    id: 2,
    name: '湿度异常报警',
    dataPointName: '湿度传感器 1',
    deviceName: '湿度传感器 1',
    value: '25%',
    level: 'serious',
    status: 'confirmed',
    createTime: '2026-03-04 09:30:00',
    description: '湿度低于设定阈值。',
  },
  {
    id: 3,
    name: '压力异常报警',
    dataPointName: '压力传感器 1',
    deviceName: '压力传感器 1',
    value: '2.2MPa',
    level: 'warning',
    status: 'processed',
    createTime: '2026-03-03 16:45:00',
    description: '压力波动超限。',
  },
]

const isValidAlarmItem = (item: unknown): item is RealTimeAlarmItem => {
  if (!item || typeof item !== 'object') return false

  const record = item as Record<string, unknown>
  return (
    typeof record.id === 'number' &&
    typeof record.name === 'string' &&
    typeof record.dataPointName === 'string' &&
    typeof record.deviceName === 'string' &&
    typeof record.value === 'string' &&
    typeof record.level === 'string' &&
    typeof record.status === 'string' &&
    typeof record.createTime === 'string' &&
    typeof record.description === 'string'
  )
}

const loadRecords = (): RealTimeAlarmItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seedData

    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || !parsed.every(isValidAlarmItem)) {
      localStorage.removeItem(STORAGE_KEY)
      return seedData
    }

    return parsed
  } catch {
    return seedData
  }
}

const formatDateTime = () =>
  new Date().toLocaleString('zh-CN', {
    hour12: false,
  })

export const useRealTimeAlarmStore = defineStore('realTimeAlarm', () => {
  const records = ref<RealTimeAlarmItem[]>(loadRecords())

  const persist = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records.value))
  }

  const stats = computed(() => ({
    total: records.value.length,
    emergency: records.value.filter((item) => item.level === 'emergency').length,
    serious: records.value.filter((item) => item.level === 'serious').length,
    avgResponseTime: 8,
    avgProcessTime: 18,
  }))

  const updateStatus = (id: number, status: RealTimeAlarmStatus) => {
    const target = records.value.find((item) => item.id === id)
    if (!target) return false

    target.status = status
    persist()
    return true
  }

  const batchConfirm = (ids: number[]) => {
    const idSet = new Set(ids)
    let changed = 0

    records.value.forEach((item) => {
      if (!idSet.has(item.id) || item.status !== 'unconfirmed') return
      item.status = 'confirmed'
      changed += 1
    })

    if (changed > 0) {
      persist()
    }

    return changed
  }

  const createAlarm = (payload: CreateRealTimeAlarmPayload) => {
    const nextId = records.value.length ? Math.max(...records.value.map((item) => item.id)) + 1 : 1

    records.value.unshift({
      id: nextId,
      name: payload.name,
      dataPointName: payload.dataPointName,
      deviceName: payload.deviceName,
      value: payload.value,
      level: payload.level,
      status: 'unconfirmed',
      createTime: formatDateTime(),
      description: payload.description,
    })

    persist()
  }

  return {
    records,
    stats,
    updateStatus,
    batchConfirm,
    createAlarm,
  }
})
