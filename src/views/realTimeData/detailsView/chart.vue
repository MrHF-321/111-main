<template>
  <div class="chart-container">
    <el-table :data="tableData" style="width: 100%; margin-bottom: 24px">
      <el-table-column prop="name" label="统计项" width="140" />
      <el-table-column prop="value" label="数值" />
      <el-table-column prop="unit" label="单位" width="100" />
    </el-table>

    <div ref="chartRef" class="chart-content"></div>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import * as echarts from 'echarts'

const props = defineProps<{
  dataPoint: {
    id: number
    name: string
    unit: string
  }
  timeRange: string
  stats: {
    avg: number
    max: number
    min: number
    std: number
  }
}>()

const chartRef = ref<HTMLDivElement | null>(null)
let chart: echarts.ECharts | null = null

const tableData = computed(() => [
  { name: '平均值', value: props.stats.avg ?? 0, unit: props.dataPoint?.unit ?? '' },
  { name: '最大值', value: props.stats.max ?? 0, unit: props.dataPoint?.unit ?? '' },
  { name: '最小值', value: props.stats.min ?? 0, unit: props.dataPoint?.unit ?? '' },
  { name: '标准差', value: props.stats.std ?? 0, unit: props.dataPoint?.unit ?? '' },
])

const getTimeRangeText = (range: string) => {
  const rangeMap: Record<string, string> = {
    '1h': '近 1 小时',
    '24h': '近 24 小时',
    '7d': '近 7 天',
    '30d': '近 30 天',
  }

  return rangeMap[range] ?? range
}

const renderChart = () => {
  if (!chartRef.value || !props.dataPoint) return

  if (!chart) {
    chart = echarts.init(chartRef.value)
  }

  chart.setOption({
    title: {
      text: `${props.dataPoint.name} - ${getTimeRangeText(props.timeRange)}统计趋势`,
      left: 'center',
      textStyle: {
        fontSize: 16,
        fontWeight: 600,
      },
    },
    tooltip: {
      trigger: 'axis',
    },
    grid: {
      top: 64,
      left: 40,
      right: 20,
      bottom: 30,
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: ['平均值', '最大值', '最小值', '标准差'],
    },
    yAxis: {
      type: 'value',
      name: props.dataPoint.unit,
    },
    series: [
      {
        type: 'line',
        smooth: true,
        data: [props.stats.avg, props.stats.max, props.stats.min, props.stats.std],
        lineStyle: {
          width: 3,
          color: '#409eff',
        },
        itemStyle: {
          color: '#409eff',
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.35)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.05)' },
          ]),
        },
      },
    ],
  })
}

watch(() => [props.dataPoint, props.timeRange, props.stats], renderChart, { deep: true })

onMounted(() => {
  renderChart()
  window.addEventListener('resize', renderChart)
})

onUnmounted(() => {
  window.removeEventListener('resize', renderChart)
  chart?.dispose()
  chart = null
})
</script>

<style scoped>
.chart-container {
  width: 100%;
}

.chart-content {
  width: 100%;
  height: 400px;
  border-radius: 12px;
  background: var(--content-bg);
}
</style>
