export interface Stats {
  timeRange: string
  avg: number
  max: number
  min: number
  std: number
}

export interface DataPoint {
  id: number
  name: string
  category: string
  value: number
  unit: string
  status: 'normal' | 'warning'
  updateTime: string
  createTime: string
  description: string
  stats: Stats[]
}

const generateStats = (baseValue: number, range = 5): Stats[] => {
  const timeRanges = ['1h', '24h', '7d', '30d']

  return timeRanges.map((timeRange) => {
    const avg = Number((baseValue + (Math.random() * range - range / 2)).toFixed(1))
    const max = Number((avg + Math.random() * 3).toFixed(1))
    const min = Number((avg - Math.random() * 3).toFixed(1))
    const std = Number((Math.random() * 2 + 0.5).toFixed(1))

    return { timeRange, avg, max, min, std }
  })
}

export const mockDataPoints: DataPoint[] = [
  {
    id: 1,
    name: '温度传感器 1',
    category: '温度',
    value: 25.5,
    unit: '°C',
    status: 'normal',
    updateTime: '2026-03-04 14:30:00',
    createTime: '2026-01-01 00:00:00',
    description: '主温度传感器，位于生产车间。',
    stats: generateStats(25.5),
  },
  {
    id: 2,
    name: '湿度传感器 1',
    category: '湿度',
    value: 45.2,
    unit: '%',
    status: 'normal',
    updateTime: '2026-03-04 14:29:00',
    createTime: '2026-01-01 00:00:00',
    description: '主湿度传感器，位于生产车间。',
    stats: generateStats(45.2, 10),
  },
  {
    id: 3,
    name: '压力传感器 1',
    category: '压力',
    value: 1.2,
    unit: 'MPa',
    status: 'warning',
    updateTime: '2026-03-04 14:28:00',
    createTime: '2026-01-01 00:00:00',
    description: '压力监测点，位于管道系统。',
    stats: generateStats(1.2, 0.5),
  },
  {
    id: 4,
    name: '流量传感器 1',
    category: '流量',
    value: 12.5,
    unit: 'L/min',
    status: 'normal',
    updateTime: '2026-03-04 14:27:00',
    createTime: '2026-01-01 00:00:00',
    description: '流量监测点，位于供水管路。',
    stats: generateStats(12.5, 3),
  },
  {
    id: 5,
    name: '温度传感器 2',
    category: '温度',
    value: 28.3,
    unit: '°C',
    status: 'warning',
    updateTime: '2026-03-04 14:26:00',
    createTime: '2026-01-01 00:00:00',
    description: '备用温度传感器，位于仓储区域。',
    stats: generateStats(28.3),
  },
  {
    id: 6,
    name: '湿度传感器 2',
    category: '湿度',
    value: 52.8,
    unit: '%',
    status: 'normal',
    updateTime: '2026-03-04 14:25:00',
    createTime: '2026-01-01 00:00:00',
    description: '备用湿度传感器，位于仓储区域。',
    stats: generateStats(52.8, 10),
  },
  {
    id: 7,
    name: '压力传感器 2',
    category: '压力',
    value: 0.8,
    unit: 'MPa',
    status: 'normal',
    updateTime: '2026-03-04 14:24:00',
    createTime: '2026-01-01 00:00:00',
    description: '备用压力传感器，位于动力系统。',
    stats: generateStats(0.8, 0.5),
  },
  {
    id: 8,
    name: '流量传感器 2',
    category: '流量',
    value: 15.3,
    unit: 'L/min',
    status: 'warning',
    updateTime: '2026-03-04 14:23:00',
    createTime: '2026-01-01 00:00:00',
    description: '备用流量传感器，位于动力系统。',
    stats: generateStats(15.3, 3),
  },
  {
    id: 9,
    name: '温度传感器 3',
    category: '温度',
    value: 22.1,
    unit: '°C',
    status: 'normal',
    updateTime: '2026-03-04 14:22:00',
    createTime: '2026-01-01 00:00:00',
    description: '环境温度监测点，位于办公区域。',
    stats: generateStats(22.1),
  },
  {
    id: 10,
    name: '压力传感器 3',
    category: '压力',
    value: 1.5,
    unit: 'MPa',
    status: 'normal',
    updateTime: '2026-03-04 14:21:00',
    createTime: '2026-01-01 00:00:00',
    description: '高压监测点，位于动力系统。',
    stats: generateStats(1.5, 0.5),
  },
]
