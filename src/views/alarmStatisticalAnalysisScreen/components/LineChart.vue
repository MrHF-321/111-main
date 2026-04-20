<template>
  <div class="chart-wrapper" ref="chartRef"></div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue'
import * as echarts from 'echarts/core'
import {
  GridComponent,
  LegendComponent,
  TooltipComponent,
  ToolboxComponent,
} from 'echarts/components'
import type {
  GridComponentOption,
  LegendComponentOption,
  TooltipComponentOption,
  ToolboxComponentOption,
} from 'echarts/components'
import { LineChart } from 'echarts/charts'
import type { LineSeriesOption } from 'echarts/charts'
import { CanvasRenderer } from 'echarts/renderers'

function useDebounceFn<T extends (...args: any[]) => any>(fn: T, delay: number) {
  let timer: ReturnType<typeof setTimeout> | null = null
  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

echarts.use([
  GridComponent,
  LegendComponent,
  TooltipComponent,
  ToolboxComponent,
  LineChart,
  CanvasRenderer,
])

type EChartsOption = echarts.ComposeOption<
  | GridComponentOption
  | LegendComponentOption
  | TooltipComponentOption
  | ToolboxComponentOption
  | LineSeriesOption
>

interface Props {
  data?: {
    dates: string[]
    series: { name: string; data: number[] }[]
  }
}

const props = withDefaults(defineProps<Props>(), {
  data: () => ({
    dates: ['1.19', '1.20', '1.21', '1.22', '1.23', '1.24', '1.25'],
    series: [
      { name: '高高报', data: [301, 928, 338, 0, 1, 230, 4] },
      { name: '高报', data: [333, 172, 164, 184, 307, 330, 1677] },
      { name: '低低报', data: [5, 24, 201, 20, 0, 0, 0] },
      { name: '低报', data: [12, 0, 301, 0, 0, 0, 0] },
    ]
  })
})

const chartRef = ref<HTMLElement | null>(null)
let myChart: echarts.ECharts | null = null

const resizeChart = () => {
  if (myChart) {
    myChart.resize()
  }
}

const debounceResize = useDebounceFn(resizeChart, 300)

const updateChart = () => {
  if (myChart) {
    const option: EChartsOption = {
      tooltip: {
        trigger: 'axis',
      },
      legend: {
        data: props.data.series.map(s => s.name),
        top: 'top',
        left: 'center',
      },
      grid: {
        left: '3%',
        right: '4%',
        top: '15%',
        bottom: '3%',
        containLabel: true,
      },
      toolbox: {
        feature: {
          saveAsImage: {},
        },
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: props.data.dates,
      },
      yAxis: {
        type: 'value',
        name: '报警数量',
        axisLabel: {
          formatter: '{value} ',
        },
        splitLine: {
          show: true,
          lineStyle: {
            color: ['#eee'],
          },
        },
      },
      series: props.data.series.map(s => ({
        name: s.name,
        type: 'line',
        stack: 'Total',
        data: s.data,
      })),
    }
    myChart.setOption(option)
  }
}

watch(() => props.data, () => {
  updateChart()
}, { deep: true })

onMounted(() => {
  if (chartRef.value) {
    myChart = echarts.init(chartRef.value)
    updateChart()
    window.addEventListener('resize', debounceResize)
    nextTick(() => {
      myChart?.resize()
    })
  }
})

onUnmounted(() => {
  if (myChart) {
    myChart.dispose()
    myChart = null
  }
  window.removeEventListener('resize', debounceResize)
})
</script>

<style scoped lang="scss">
.chart-wrapper {
  width: 100%;
  height: 100%;
  min-height: 200px;
}
</style>
