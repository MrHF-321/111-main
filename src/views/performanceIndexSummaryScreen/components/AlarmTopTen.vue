<template>
  <div class="chart-wrap">
    <div class="tab-strip">
      <button
        v-for="tab in tabs"
        :key="tab.value"
        type="button"
        class="tab-btn"
        :class="{ active: activeTab === tab.value }"
        @click="activeTab = tab.value"
      >
        {{ tab.label }}
      </button>
    </div>
    <div class="tab-hint">{{ activeTabMeta }}</div>
    <div ref="chartRef" class="chart"></div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import * as echarts from 'echarts/core'
import { GridComponent, TooltipComponent } from 'echarts/components'
import type { GridComponentOption, TooltipComponentOption } from 'echarts/components'
import { BarChart } from 'echarts/charts'
import type { BarSeriesOption } from 'echarts/charts'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([GridComponent, TooltipComponent, BarChart, CanvasRenderer])

type EChartsOption = echarts.ComposeOption<GridComponentOption | TooltipComponentOption | BarSeriesOption>

interface Props {
  data?: {
    name: string
    value: number
  }[]
}

const props = withDefaults(defineProps<Props>(), {
  data: () => [
    { name: 'PT-101', value: 280 },
    { name: 'PT-102', value: 200 },
    { name: 'PT-103', value: 150 },
    { name: 'PT-104', value: 120 },
    { name: 'PT-105', value: 90 },
  ],
})

const tabs = [
  { value: 'count', label: '报警次数' },
  { value: 'duration', label: '报警时长' },
  { value: 'jitter', label: '抖动报警' },
]

const activeTab = ref('count')
const chartRef = ref<HTMLElement | null>(null)
let chart: echarts.ECharts | null = null
let resizeObserver: ResizeObserver | null = null

const currentData = computed(() => {
  if (activeTab.value === 'duration') {
    return props.data
      .map((item, index) => ({
        name: item.name,
        value: Math.round(item.value * 1.15 + (index + 1) * 6),
      }))
  }

  if (activeTab.value === 'jitter') {
    return props.data
      .map((item, index) => ({
        name: item.name,
        value: Math.max(1, Math.round(item.value * 0.58 + (props.data.length - index) * 4)),
      }))
  }

  return props.data.map(item => ({
    name: item.name,
    value: item.value,
  }))
})

const activeTabMeta = computed(() => {
  if (activeTab.value === 'duration') return '按累计报警时长排序'
  if (activeTab.value === 'jitter') return '按抖动报警频次排序'
  return '按报警次数排序'
})

const renderChart = () => {
  if (!chart) return
  const sorted = [...currentData.value].sort((a, b) => a.value - b.value)
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    grid: {
      top: 12,
      left: 12,
      right: 18,
      bottom: 0,
      containLabel: true,
    },
    xAxis: {
      type: 'value',
      splitLine: {
        lineStyle: { color: 'rgba(255,255,255,0.08)' },
      },
      axisLabel: { color: 'rgba(220,242,255,0.72)' },
    },
    yAxis: {
      type: 'category',
      data: sorted.map(item => item.name),
      axisLabel: {
        color: '#e8f8ff',
      },
      axisTick: { show: false },
      axisLine: { show: false },
    },
    series: [
      {
        type: 'bar',
        data: sorted.map(item => item.value),
        barWidth: 16,
        showBackground: true,
        backgroundStyle: {
          color: 'rgba(255,255,255,0.04)',
        },
        itemStyle: {
          borderRadius: [0, 10, 10, 0],
          color: new echarts.graphic.LinearGradient(1, 0, 0, 0, [
            { offset: 0, color: '#52ffb8' },
            { offset: 0.5, color: '#63d6ff' },
            { offset: 1, color: '#3f88ff' },
          ]),
        },
        label: {
          show: true,
          position: 'right',
          color: '#f4fbff',
        },
      },
    ],
    animationDuration: 800,
  }
  chart.setOption(option, true)
  chart.resize()
}

const resize = () => chart?.resize()

watch([currentData, activeTab], async () => {
  await nextTick()
  renderChart()
}, { deep: true })

onMounted(() => {
  if (chartRef.value) {
    chart = echarts.init(chartRef.value)
    nextTick(() => {
      renderChart()
      setTimeout(() => {
        chart?.resize()
      }, 80)
    })
    window.addEventListener('resize', resize)
    resizeObserver = new ResizeObserver(() => {
      chart?.resize()
    })
    resizeObserver.observe(chartRef.value)
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', resize)
  resizeObserver?.disconnect()
  resizeObserver = null
  chart?.dispose()
  chart = null
})
</script>

<style scoped lang="scss">
.chart-wrap {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tab-strip {
  display: inline-flex;
  align-self: flex-start;
  gap: 8px;
  padding: 4px;
  border-radius: 999px;
  background: rgba(7, 22, 40, 0.88);
  border: 1px solid rgba(99, 214, 255, 0.1);
}

.tab-btn {
  height: 34px;
  padding: 0 16px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: rgba(208, 233, 255, 0.7);
  font-size: 13px;
  cursor: pointer;
  transition: 0.2s ease;
}

.tab-btn.active {
  color: #04111f;
  background: linear-gradient(90deg, #63d6ff, #52ffb8);
  font-weight: 700;
}

.tab-hint {
  font-size: 12px;
  color: rgba(208, 233, 255, 0.68);
}

.chart {
  flex: 1;
  width: 100%;
  min-height: 260px;
  height: 260px;
}
</style>
