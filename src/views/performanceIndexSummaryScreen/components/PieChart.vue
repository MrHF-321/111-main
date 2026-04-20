<template>
  <div class="pie-wrap">
    <div ref="chartRef" class="pie-chart"></div>
    <div class="legend-list">
      <div class="legend-item" v-for="(item, index) in data" :key="item.name">
        <span class="legend-color" :style="{ background: colors[index % colors.length] }"></span>
        <span class="legend-name">{{ item.name }}</span>
        <span class="legend-value"><AnimatedNumber :value="item.value" /></span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import * as echarts from 'echarts/core'
import { LegendComponent, TooltipComponent } from 'echarts/components'
import type { LegendComponentOption, TooltipComponentOption } from 'echarts/components'
import { PieChart as EPieChart } from 'echarts/charts'
import type { PieSeriesOption } from 'echarts/charts'
import { CanvasRenderer } from 'echarts/renderers'
import AnimatedNumber from './AnimatedNumber.vue'

echarts.use([LegendComponent, TooltipComponent, EPieChart, CanvasRenderer])

type EChartsOption = echarts.ComposeOption<LegendComponentOption | TooltipComponentOption | PieSeriesOption>

interface Props {
  data?: { name: string; value: number }[]
}

const props = withDefaults(defineProps<Props>(), {
  data: () => [
    { name: 'P1', value: 25 },
    { name: 'P2', value: 20 },
    { name: 'P3', value: 30 },
    { name: 'P4', value: 25 },
  ],
})

const colors = ['#ff7b7b', '#ffb957', '#63d6ff', '#52ffb8', '#927bff']
const chartRef = ref<HTMLElement | null>(null)
let chart: echarts.ECharts | null = null

const renderChart = () => {
  if (!chart) return
  const option: EChartsOption = {
    color: colors,
    tooltip: {
      trigger: 'item',
    },
    series: [
      {
        type: 'pie',
        radius: ['56%', '78%'],
        center: ['42%', '50%'],
        avoidLabelOverlap: true,
        itemStyle: {
          borderColor: '#081726',
          borderWidth: 4,
        },
        label: {
          show: false,
        },
        labelLine: {
          show: false,
        },
        data: props.data,
        emphasis: {
          scale: true,
          scaleSize: 8,
        },
      },
    ],
    animationDuration: 900,
  }
  chart.setOption(option)
}

const resize = () => chart?.resize()

watch(() => props.data, async () => {
  await nextTick()
  renderChart()
}, { deep: true })

onMounted(() => {
  if (chartRef.value) {
    chart = echarts.init(chartRef.value)
    renderChart()
    window.addEventListener('resize', resize)
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', resize)
  chart?.dispose()
  chart = null
})
</script>

<style scoped lang="scss">
.pie-wrap {
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 12px;
  align-items: center;
}

.pie-chart {
  width: 100%;
  height: 100%;
  min-height: 260px;
}

.legend-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.legend-item {
  display: grid;
  grid-template-columns: 12px minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 14px;
  background: rgba(8, 25, 42, 0.86);
  border: 1px solid rgba(99, 214, 255, 0.08);
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.legend-name {
  font-size: 13px;
  color: rgba(233, 246, 255, 0.88);
}

.legend-value {
  font-size: 18px;
  font-weight: 700;
  color: #f7fbff;
}

@media (max-width: 767px) {
  .pie-wrap {
    grid-template-columns: 1fr;
  }
}
</style>
