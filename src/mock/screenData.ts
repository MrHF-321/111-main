export interface AreaData {
  id: number
  label: string
  children?: AreaData[]
}

export const areaTreeData: AreaData[] = [
  {
    id: 0,
    label: '全部区域',
    children: [
      {
        id: 11,
        label: '生产车间',
        children: [
          { id: 111, label: '车间一' },
          { id: 112, label: '车间二' },
          { id: 113, label: '车间三' },
        ],
      },
      {
        id: 12,
        label: '仓储区域',
        children: [
          { id: 121, label: '原料仓库' },
          { id: 122, label: '成品仓库' },
        ],
      },
      {
        id: 13,
        label: '办公区域',
        children: [
          { id: 131, label: '办公楼 A' },
          { id: 132, label: '办公楼 B' },
        ],
      },
      {
        id: 14,
        label: '动力区域',
        children: [
          { id: 141, label: '配电室' },
          { id: 142, label: '锅炉房' },
        ],
      },
    ],
  },
]

export const flatAreaList = [
  { id: 0, name: '全部区域' },
  { id: 11, name: '生产车间' },
  { id: 111, name: '车间一' },
  { id: 112, name: '车间二' },
  { id: 113, name: '车间三' },
  { id: 12, name: '仓储区域' },
  { id: 121, name: '原料仓库' },
  { id: 122, name: '成品仓库' },
  { id: 13, name: '办公区域' },
  { id: 131, name: '办公楼 A' },
  { id: 132, name: '办公楼 B' },
  { id: 14, name: '动力区域' },
  { id: 141, name: '配电室' },
  { id: 142, name: '锅炉房' },
]

export interface AlarmStatisticalData {
  barChartData: {
    categories: string[]
    values: number[]
  }
  lineChartData: {
    dates: string[]
    series: {
      name: string
      data: number[]
    }[]
  }
  pieChartData: {
    name: string
    value: number
  }[]
  areaLineChartData: {
    dates: string[]
    values: [string, number][]
  }
  reverseBarChartData: {
    categories: string[]
    values: number[]
  }
  pieChart2Data: {
    name: string
    value: number
  }[]
  barChart2Data: {
    name: string
    value: number
  }[]
  barChart3Data: {
    name: string
    value: number
  }[]
}

export interface PerformanceIndexData {
  statisticalIndicators: {
    avgConfirmTime: number
    avgRecoveryTime: number
    confirmTimelyRate: number
    recoveryTimelyRate: number
    alarmCount: number
    instantAlarmCount: number
    jitterAlarmCount: number
    staleAlarmCount: number
  }
  alarmHealthy: {
    score: number
    level: string
  }
  occurrenceRate: {
    dailyAvgAlarm: { value: number; target: string; max: string; change: number; isUp: boolean }
    hourlyAvgAlarm: { value: number; target: string; max: string; change: number; isUp: boolean }
    tenMinAvgAlarm: { value: number; target: string; max: string; change: number; isUp: boolean }
    tenMinPeakAlarm: { value: number; target: string; max: string; change: number; isUp: boolean }
  }
  performanceIndex: {
    confirmTimelyRate: { value: number; target: string; change: number; isUp: boolean }
    recoveryTimelyRate: { value: number; target: string; change: number; isUp: boolean }
    avgConfirmTime: { value: number; target: string; change: number; isUp: boolean }
    avgRecoveryTime: { value: number; target: string; change: number; isUp: boolean }
  }
  alarmTopTen: {
    name: string
    value: number
  }[]
  alarmFloodRecords: {
    id: number
    time: string
    area: string
    count: number
    duration: string
  }[]
  alarmPriorityDistribution: {
    name: string
    value: number
  }[]
}

type AlarmLeafConfig = {
  id: number
  name: string
  monthlyCategories: string[]
  monthlyValues: number[]
  trendSeries: {
    name: string
    data: number[]
  }[]
  typeDistribution: {
    name: string
    value: number
  }[]
  calendarTrend: number[]
  weeklyFloodValues: number[]
  floodTypeDistribution: {
    name: string
    value: number
  }[]
  instantAlarmPoints: {
    name: string
    value: number
  }[]
  jitterAlarmPoints: {
    name: string
    value: number
  }[]
}

const alarmDates = ['1.19', '1.20', '1.21', '1.22', '1.23', '1.24', '1.25']
const calendarDates = [
  '2026-01-19',
  '2026-01-20',
  '2026-01-21',
  '2026-01-22',
  '2026-01-23',
  '2026-01-24',
  '2026-01-25',
  '2026-01-26',
  '2026-01-27',
]
const weeklyCategories = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

const alarmLeafConfigs: Record<number, AlarmLeafConfig> = {
  111: {
    id: 111,
    name: '车间一',
    monthlyCategories: ['温度高报', '压力高报', '流量低报', '液位波动', '设备连锁', '通信中断', '其他'],
    monthlyValues: [158, 133, 119, 104, 86, 42, 27],
    trendSeries: [
      { name: '高高报警', data: [18, 22, 17, 19, 24, 20, 18] },
      { name: '高报警', data: [42, 38, 45, 47, 44, 41, 40] },
      { name: '低低报警', data: [9, 7, 10, 11, 8, 9, 7] },
      { name: '低报警', data: [16, 14, 18, 15, 17, 16, 14] },
    ],
    typeDistribution: [
      { name: '高高报警', value: 138 },
      { name: '高报警', value: 297 },
      { name: '低报警', value: 110 },
      { name: '低低报警', value: 61 },
    ],
    calendarTrend: [56, 62, 68, 61, 58, 49, 46, 53, 51],
    weeklyFloodValues: [29, 35, 32, 30, 28, 18, 15],
    floodTypeDistribution: [
      { name: '正常报警', value: 320 },
      { name: '瞬时报警', value: 165 },
      { name: '抖动报警', value: 118 },
      { name: '陈旧报警', value: 72 },
      { name: '其他', value: 38 },
    ],
    instantAlarmPoints: [
      { name: 'TI-101', value: 36 },
      { name: 'PI-202', value: 31 },
      { name: 'FI-303', value: 27 },
      { name: 'LI-404', value: 20 },
      { name: 'XV-501', value: 16 },
    ],
    jitterAlarmPoints: [
      { name: 'TI-102', value: 41 },
      { name: 'PI-203', value: 30 },
      { name: 'FI-304', value: 24 },
      { name: 'LI-405', value: 19 },
      { name: 'XV-502', value: 12 },
    ],
  },
  112: {
    id: 112,
    name: '车间二',
    monthlyCategories: ['温度高报', '压力高报', '流量低报', '液位波动', '设备连锁', '通信中断', '其他'],
    monthlyValues: [126, 149, 132, 89, 63, 35, 24],
    trendSeries: [
      { name: '高高报警', data: [14, 16, 15, 17, 18, 16, 15] },
      { name: '高报警', data: [37, 40, 41, 39, 43, 44, 39] },
      { name: '低低报警', data: [6, 8, 7, 8, 9, 7, 6] },
      { name: '低报警', data: [13, 12, 14, 13, 15, 14, 13] },
    ],
    typeDistribution: [
      { name: '高高报警', value: 111 },
      { name: '高报警', value: 283 },
      { name: '低报警', value: 94 },
      { name: '低低报警', value: 51 },
    ],
    calendarTrend: [49, 52, 57, 59, 61, 55, 47, 44, 46],
    weeklyFloodValues: [26, 28, 31, 27, 25, 17, 14],
    floodTypeDistribution: [
      { name: '正常报警', value: 298 },
      { name: '瞬时报警', value: 152 },
      { name: '抖动报警', value: 96 },
      { name: '陈旧报警', value: 55 },
      { name: '其他', value: 31 },
    ],
    instantAlarmPoints: [
      { name: 'TI-111', value: 34 },
      { name: 'PI-212', value: 29 },
      { name: 'FI-313', value: 23 },
      { name: 'LI-414', value: 18 },
      { name: 'XV-511', value: 14 },
    ],
    jitterAlarmPoints: [
      { name: 'TI-112', value: 39 },
      { name: 'PI-213', value: 28 },
      { name: 'FI-314', value: 21 },
      { name: 'LI-415', value: 17 },
      { name: 'XV-512', value: 11 },
    ],
  },
  113: {
    id: 113,
    name: '车间三',
    monthlyCategories: ['温度高报', '压力高报', '流量低报', '液位波动', '设备连锁', '通信中断', '其他'],
    monthlyValues: [109, 121, 116, 96, 58, 29, 18],
    trendSeries: [
      { name: '高高报警', data: [12, 13, 12, 14, 15, 13, 12] },
      { name: '高报警', data: [31, 33, 36, 35, 37, 34, 32] },
      { name: '低低报警', data: [5, 6, 5, 7, 6, 5, 4] },
      { name: '低报警', data: [11, 10, 12, 11, 12, 12, 10] },
    ],
    typeDistribution: [
      { name: '高高报警', value: 92 },
      { name: '高报警', value: 241 },
      { name: '低报警', value: 81 },
      { name: '低低报警', value: 38 },
    ],
    calendarTrend: [42, 44, 45, 48, 51, 47, 43, 40, 39],
    weeklyFloodValues: [21, 24, 26, 22, 20, 13, 11],
    floodTypeDistribution: [
      { name: '正常报警', value: 251 },
      { name: '瞬时报警', value: 131 },
      { name: '抖动报警', value: 84 },
      { name: '陈旧报警', value: 47 },
      { name: '其他', value: 26 },
    ],
    instantAlarmPoints: [
      { name: 'TI-121', value: 28 },
      { name: 'PI-222', value: 24 },
      { name: 'FI-323', value: 20 },
      { name: 'LI-424', value: 16 },
      { name: 'XV-521', value: 11 },
    ],
    jitterAlarmPoints: [
      { name: 'TI-122', value: 31 },
      { name: 'PI-223', value: 25 },
      { name: 'FI-324', value: 19 },
      { name: 'LI-425', value: 15 },
      { name: 'XV-522', value: 9 },
    ],
  },
  121: {
    id: 121,
    name: '原料仓库',
    monthlyCategories: ['高温预警', '湿度超限', '门禁异常', '烟感预警', '库存偏差', '通信中断', '其他'],
    monthlyValues: [93, 118, 72, 65, 41, 20, 14],
    trendSeries: [
      { name: '高高报警', data: [6, 8, 7, 7, 9, 8, 6] },
      { name: '高报警', data: [24, 27, 25, 29, 28, 26, 23] },
      { name: '低低报警', data: [3, 4, 4, 5, 3, 4, 3] },
      { name: '低报警', data: [8, 9, 10, 9, 10, 8, 7] },
    ],
    typeDistribution: [
      { name: '高高报警', value: 51 },
      { name: '高报警', value: 182 },
      { name: '低报警', value: 74 },
      { name: '低低报警', value: 26 },
    ],
    calendarTrend: [24, 28, 31, 30, 34, 29, 27, 25, 23],
    weeklyFloodValues: [10, 12, 11, 13, 15, 9, 8],
    floodTypeDistribution: [
      { name: '正常报警', value: 186 },
      { name: '瞬时报警', value: 82 },
      { name: '抖动报警', value: 57 },
      { name: '陈旧报警', value: 29 },
      { name: '其他', value: 18 },
    ],
    instantAlarmPoints: [
      { name: 'WH-T01', value: 22 },
      { name: 'WH-H02', value: 19 },
      { name: 'WH-D03', value: 17 },
      { name: 'WH-S04', value: 13 },
      { name: 'WH-C05', value: 8 },
    ],
    jitterAlarmPoints: [
      { name: 'WH-T11', value: 24 },
      { name: 'WH-H12', value: 17 },
      { name: 'WH-D13', value: 15 },
      { name: 'WH-S14', value: 12 },
      { name: 'WH-C15', value: 7 },
    ],
  },
  122: {
    id: 122,
    name: '成品仓库',
    monthlyCategories: ['高温预警', '湿度超限', '门禁异常', '烟感预警', '库存偏差', '通信中断', '其他'],
    monthlyValues: [76, 102, 61, 52, 35, 17, 11],
    trendSeries: [
      { name: '高高报警', data: [5, 6, 6, 7, 7, 6, 5] },
      { name: '高报警', data: [21, 23, 22, 24, 25, 23, 21] },
      { name: '低低报警', data: [2, 3, 3, 3, 2, 3, 2] },
      { name: '低报警', data: [7, 8, 8, 7, 8, 7, 6] },
    ],
    typeDistribution: [
      { name: '高高报警', value: 42 },
      { name: '高报警', value: 159 },
      { name: '低报警', value: 63 },
      { name: '低低报警', value: 18 },
    ],
    calendarTrend: [20, 23, 24, 26, 28, 25, 22, 21, 19],
    weeklyFloodValues: [8, 10, 9, 11, 12, 7, 6],
    floodTypeDistribution: [
      { name: '正常报警', value: 162 },
      { name: '瞬时报警', value: 74 },
      { name: '抖动报警', value: 49 },
      { name: '陈旧报警', value: 26 },
      { name: '其他', value: 15 },
    ],
    instantAlarmPoints: [
      { name: 'FG-T01', value: 18 },
      { name: 'FG-H02', value: 15 },
      { name: 'FG-D03', value: 13 },
      { name: 'FG-S04', value: 11 },
      { name: 'FG-C05', value: 7 },
    ],
    jitterAlarmPoints: [
      { name: 'FG-T11', value: 20 },
      { name: 'FG-H12', value: 14 },
      { name: 'FG-D13', value: 12 },
      { name: 'FG-S14', value: 10 },
      { name: 'FG-C15', value: 6 },
    ],
  },
  131: {
    id: 131,
    name: '办公楼 A',
    monthlyCategories: ['空调异常', '门禁异常', '网络掉线', '消防预警', '照明故障', '视频离线', '其他'],
    monthlyValues: [48, 64, 55, 22, 19, 17, 8],
    trendSeries: [
      { name: '高高报警', data: [2, 3, 3, 2, 4, 3, 2] },
      { name: '高报警', data: [12, 14, 15, 13, 16, 14, 13] },
      { name: '低低报警', data: [1, 1, 2, 1, 1, 1, 1] },
      { name: '低报警', data: [5, 6, 5, 6, 7, 5, 5] },
    ],
    typeDistribution: [
      { name: '高高报警', value: 19 },
      { name: '高报警', value: 97 },
      { name: '低报警', value: 41 },
      { name: '低低报警', value: 8 },
    ],
    calendarTrend: [11, 13, 15, 14, 16, 14, 12, 11, 10],
    weeklyFloodValues: [4, 5, 6, 5, 4, 3, 2],
    floodTypeDistribution: [
      { name: '正常报警', value: 98 },
      { name: '瞬时报警', value: 41 },
      { name: '抖动报警', value: 27 },
      { name: '陈旧报警', value: 12 },
      { name: '其他', value: 8 },
    ],
    instantAlarmPoints: [
      { name: 'BA-AC01', value: 12 },
      { name: 'BA-DO02', value: 11 },
      { name: 'BA-NW03', value: 9 },
      { name: 'BA-FI04', value: 7 },
      { name: 'BA-CM05', value: 5 },
    ],
    jitterAlarmPoints: [
      { name: 'BA-AC11', value: 13 },
      { name: 'BA-DO12', value: 10 },
      { name: 'BA-NW13', value: 8 },
      { name: 'BA-FI14', value: 6 },
      { name: 'BA-CM15', value: 4 },
    ],
  },
  132: {
    id: 132,
    name: '办公楼 B',
    monthlyCategories: ['空调异常', '门禁异常', '网络掉线', '消防预警', '照明故障', '视频离线', '其他'],
    monthlyValues: [39, 57, 49, 18, 15, 14, 7],
    trendSeries: [
      { name: '高高报警', data: [2, 2, 2, 3, 3, 2, 2] },
      { name: '高报警', data: [10, 12, 13, 12, 13, 12, 11] },
      { name: '低低报警', data: [1, 1, 1, 1, 1, 1, 1] },
      { name: '低报警', data: [4, 5, 5, 5, 6, 5, 4] },
    ],
    typeDistribution: [
      { name: '高高报警', value: 16 },
      { name: '高报警', value: 83 },
      { name: '低报警', value: 36 },
      { name: '低低报警', value: 7 },
    ],
    calendarTrend: [9, 11, 12, 13, 14, 13, 11, 10, 9],
    weeklyFloodValues: [3, 4, 5, 4, 4, 2, 2],
    floodTypeDistribution: [
      { name: '正常报警', value: 84 },
      { name: '瞬时报警', value: 36 },
      { name: '抖动报警', value: 23 },
      { name: '陈旧报警', value: 11 },
      { name: '其他', value: 7 },
    ],
    instantAlarmPoints: [
      { name: 'BB-AC01', value: 10 },
      { name: 'BB-DO02', value: 9 },
      { name: 'BB-NW03', value: 8 },
      { name: 'BB-FI04', value: 6 },
      { name: 'BB-CM05', value: 4 },
    ],
    jitterAlarmPoints: [
      { name: 'BB-AC11', value: 11 },
      { name: 'BB-DO12', value: 8 },
      { name: 'BB-NW13', value: 7 },
      { name: 'BB-FI14', value: 5 },
      { name: 'BB-CM15', value: 3 },
    ],
  },
  141: {
    id: 141,
    name: '配电室',
    monthlyCategories: ['电压越限', '电流异常', '温升预警', '开关故障', '通信异常', 'UPS 告警', '其他'],
    monthlyValues: [142, 128, 97, 73, 52, 44, 20],
    trendSeries: [
      { name: '高高报警', data: [11, 13, 12, 14, 13, 12, 11] },
      { name: '高报警', data: [29, 31, 34, 33, 36, 32, 30] },
      { name: '低低报警', data: [4, 5, 4, 5, 4, 4, 3] },
      { name: '低报警', data: [9, 10, 11, 10, 12, 10, 9] },
    ],
    typeDistribution: [
      { name: '高高报警', value: 87 },
      { name: '高报警', value: 219 },
      { name: '低报警', value: 71 },
      { name: '低低报警', value: 29 },
    ],
    calendarTrend: [38, 42, 46, 49, 45, 41, 39, 36, 34],
    weeklyFloodValues: [19, 23, 24, 22, 20, 14, 12],
    floodTypeDistribution: [
      { name: '正常报警', value: 244 },
      { name: '瞬时报警', value: 102 },
      { name: '抖动报警', value: 73 },
      { name: '陈旧报警', value: 34 },
      { name: '其他', value: 22 },
    ],
    instantAlarmPoints: [
      { name: 'PD-V01', value: 30 },
      { name: 'PD-A02', value: 25 },
      { name: 'PD-T03', value: 21 },
      { name: 'PD-S04', value: 17 },
      { name: 'PD-U05', value: 12 },
    ],
    jitterAlarmPoints: [
      { name: 'PD-V11', value: 33 },
      { name: 'PD-A12', value: 24 },
      { name: 'PD-T13', value: 20 },
      { name: 'PD-S14', value: 15 },
      { name: 'PD-U15', value: 10 },
    ],
  },
  142: {
    id: 142,
    name: '锅炉房',
    monthlyCategories: ['蒸汽压力', '炉温过高', '液位过低', '水泵异常', '燃气报警', '通信中断', '其他'],
    monthlyValues: [136, 117, 84, 66, 59, 31, 18],
    trendSeries: [
      { name: '高高报警', data: [10, 11, 11, 12, 13, 11, 10] },
      { name: '高报警', data: [27, 29, 30, 31, 33, 30, 28] },
      { name: '低低报警', data: [5, 4, 5, 4, 5, 4, 4] },
      { name: '低报警', data: [8, 9, 9, 10, 10, 9, 8] },
    ],
    typeDistribution: [
      { name: '高高报警', value: 79 },
      { name: '高报警', value: 208 },
      { name: '低报警', value: 63 },
      { name: '低低报警', value: 31 },
    ],
    calendarTrend: [35, 37, 41, 43, 42, 38, 35, 33, 32],
    weeklyFloodValues: [18, 20, 22, 21, 19, 13, 11],
    floodTypeDistribution: [
      { name: '正常报警', value: 231 },
      { name: '瞬时报警', value: 96 },
      { name: '抖动报警', value: 68 },
      { name: '陈旧报警', value: 32 },
      { name: '其他', value: 19 },
    ],
    instantAlarmPoints: [
      { name: 'BL-P01', value: 28 },
      { name: 'BL-T02', value: 24 },
      { name: 'BL-L03', value: 20 },
      { name: 'BL-M04', value: 16 },
      { name: 'BL-G05', value: 11 },
    ],
    jitterAlarmPoints: [
      { name: 'BL-P11', value: 31 },
      { name: 'BL-T12', value: 23 },
      { name: 'BL-L13', value: 18 },
      { name: 'BL-M14', value: 14 },
      { name: 'BL-G15', value: 9 },
    ],
  },
}

const parentAreaMap: Record<number, number[]> = {
  0: [111, 112, 113, 121, 122, 131, 132, 141, 142],
  11: [111, 112, 113],
  12: [121, 122],
  13: [131, 132],
  14: [141, 142],
}

function sumNumberArray(valuesList: number[][]): number[] {
  const firstRow = valuesList[0]
  if (!firstRow) {
    return []
  }

  return firstRow.map((_, index) => valuesList.reduce((sum, current) => sum + (current[index] ?? 0), 0))
}

function sumNameValueList(
  valuesList: { name: string; value: number }[][],
): { name: string; value: number }[] {
  const firstRow = valuesList[0]
  if (!firstRow) {
    return []
  }

  return firstRow.map((item, index) => ({
    name: item.name,
    value: valuesList.reduce((sum, current) => sum + (current[index]?.value ?? 0), 0),
  }))
}

function buildAggregateAlarmConfig(areaId: number, leafIds: number[]): AlarmLeafConfig {
  const leafConfigs = leafIds
    .map(id => alarmLeafConfigs[id])
    .filter((item): item is AlarmLeafConfig => Boolean(item))
  const firstConfig = leafConfigs[0]

  if (!firstConfig) {
    return alarmLeafConfigs[111] as AlarmLeafConfig
  }

  return {
    id: areaId,
    name: flatAreaList.find(item => item.id === areaId)?.name || '全部区域',
    monthlyCategories: [...firstConfig.monthlyCategories],
    monthlyValues: sumNumberArray(leafConfigs.map(item => item.monthlyValues)),
    trendSeries: firstConfig.trendSeries.map((series, index) => ({
      name: series.name,
      data: sumNumberArray(leafConfigs.map(item => item.trendSeries[index]?.data ?? [])),
    })),
    typeDistribution: sumNameValueList(leafConfigs.map(item => item.typeDistribution)),
    calendarTrend: sumNumberArray(leafConfigs.map(item => item.calendarTrend)),
    weeklyFloodValues: sumNumberArray(leafConfigs.map(item => item.weeklyFloodValues)),
    floodTypeDistribution: sumNameValueList(leafConfigs.map(item => item.floodTypeDistribution)),
    instantAlarmPoints: sumNameValueList(leafConfigs.map(item => item.instantAlarmPoints)),
    jitterAlarmPoints: sumNameValueList(leafConfigs.map(item => item.jitterAlarmPoints)),
  }
}

function resolveAlarmConfig(areaId: number): AlarmLeafConfig {
  const directConfig = alarmLeafConfigs[areaId]
  if (directConfig) {
    return directConfig
  }

  const childIds = parentAreaMap[areaId] ?? parentAreaMap[0] ?? [111]
  return buildAggregateAlarmConfig(areaId, childIds)
}

export function getAlarmStatisticalDataByArea(areaId: number): AlarmStatisticalData {
  const config = resolveAlarmConfig(areaId)

  return {
    barChartData: {
      categories: config.monthlyCategories,
      values: config.monthlyValues,
    },
    lineChartData: {
      dates: alarmDates,
      series: config.trendSeries,
    },
    pieChartData: config.typeDistribution,
    areaLineChartData: {
      dates: calendarDates,
      values: calendarDates.map((date, index) => [date, config.calendarTrend[index] ?? 0]),
    },
    reverseBarChartData: {
      categories: weeklyCategories,
      values: config.weeklyFloodValues,
    },
    pieChart2Data: config.floodTypeDistribution,
    barChart2Data: config.instantAlarmPoints,
    barChart3Data: config.jitterAlarmPoints,
  }
}

function getAreaScale(areaId: number) {
  const scaleMap: Record<number, number> = {
    0: 1,
    11: 0.92,
    12: 0.68,
    13: 0.38,
    14: 0.77,
    111: 0.33,
    112: 0.31,
    113: 0.28,
    121: 0.36,
    122: 0.32,
    131: 0.21,
    132: 0.18,
    141: 0.41,
    142: 0.36,
  }

  return scaleMap[areaId] ?? 1
}

function getTrendChange(areaId: number) {
  const offset = areaId % 3
  return {
    change: 2 + offset,
    isUp: areaId % 2 === 0,
  }
}

export function getPerformanceIndexDataByArea(areaId: number): PerformanceIndexData {
  const scale = getAreaScale(areaId)
  const areaName = flatAreaList.find(item => item.id === areaId)?.name || '全部区域'

  const alarmCount = Math.round(1280 * scale)
  const instantAlarmCount = Math.round(168 * scale)
  const jitterAlarmCount = Math.round(124 * scale)
  const staleAlarmCount = Math.round(52 * scale)

  const score = Math.min(96, Math.round(90 - scale * 12 + 8))
  const level = score >= 90 ? '优秀' : score >= 80 ? '良好' : score >= 70 ? '一般' : '较差'

  return {
    statisticalIndicators: {
      avgConfirmTime: Math.round(85 + scale * 40),
      avgRecoveryTime: Math.round(18 + scale * 15),
      confirmTimelyRate: Math.max(86, Math.round(97 - scale * 6)),
      recoveryTimelyRate: Math.max(82, Math.round(94 - scale * 7)),
      alarmCount,
      instantAlarmCount,
      jitterAlarmCount,
      staleAlarmCount,
    },
    alarmHealthy: {
      score,
      level,
    },
    occurrenceRate: {
      dailyAvgAlarm: {
        value: Math.round(48 * scale),
        target: '<150',
        max: '<288',
        ...getTrendChange(areaId + 1),
      },
      hourlyAvgAlarm: {
        value: Number((10.8 * scale).toFixed(2)),
        target: '<6',
        max: '<12',
        ...getTrendChange(areaId + 2),
      },
      tenMinAvgAlarm: {
        value: Number((3.4 * scale).toFixed(2)),
        target: '<2',
        max: '<8',
        ...getTrendChange(areaId + 3),
      },
      tenMinPeakAlarm: {
        value: Math.round(15 * scale),
        target: '/',
        max: '<10',
        ...getTrendChange(areaId + 4),
      },
    },
    performanceIndex: {
      confirmTimelyRate: {
        value: Math.max(86, Math.round(97 - scale * 6)),
        target: '>90%',
        ...getTrendChange(areaId + 5),
      },
      recoveryTimelyRate: {
        value: Math.max(82, Math.round(94 - scale * 7)),
        target: '>85%',
        ...getTrendChange(areaId + 6),
      },
      avgConfirmTime: {
        value: Math.round(85 + scale * 40),
        target: '<180s',
        ...getTrendChange(areaId + 7),
      },
      avgRecoveryTime: {
        value: Math.round(18 + scale * 15),
        target: '<60min',
        ...getTrendChange(areaId + 8),
      },
    },
    alarmTopTen: [
      { name: `${areaName}-TI-101`, value: Math.round(88 * scale) },
      { name: `${areaName}-PI-202`, value: Math.round(75 * scale) },
      { name: `${areaName}-FI-303`, value: Math.round(68 * scale) },
      { name: `${areaName}-LI-404`, value: Math.round(54 * scale) },
      { name: `${areaName}-XI-505`, value: Math.round(43 * scale) },
      { name: `${areaName}-TI-606`, value: Math.round(38 * scale) },
      { name: `${areaName}-PI-707`, value: Math.round(31 * scale) },
      { name: `${areaName}-FI-808`, value: Math.round(26 * scale) },
      { name: `${areaName}-LI-909`, value: Math.round(21 * scale) },
      { name: `${areaName}-XI-1001`, value: Math.round(17 * scale) },
    ],
    alarmFloodRecords: [
      { id: 1, time: '2026-01-22 09:25', area: areaName, count: Math.round(32 * scale), duration: '8分钟' },
      { id: 2, time: '2026-01-23 14:10', area: areaName, count: Math.round(28 * scale), duration: '6分钟' },
      { id: 3, time: '2026-01-24 10:42', area: areaName, count: Math.round(41 * scale), duration: '11分钟' },
      { id: 4, time: '2026-01-25 16:18', area: areaName, count: Math.round(25 * scale), duration: '5分钟' },
      { id: 5, time: '2026-01-26 08:56', area: areaName, count: Math.round(37 * scale), duration: '9分钟' },
    ],
    alarmPriorityDistribution: [
      { name: '1级报警', value: Math.round(8 + 12 * scale) },
      { name: '2级报警', value: Math.round(14 + 18 * scale) },
      { name: '3级报警', value: Math.round(24 + 25 * scale) },
      { name: '4级报警', value: Math.round(30 + 28 * scale) },
    ],
  }
}
