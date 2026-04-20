<template>
  <div class="chart-wrapper" ref="chartRef"></div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue'
import * as echarts from 'echarts/core'
import { GridComponent } from 'echarts/components'
import type { GridComponentOption } from 'echarts/components'
import { BarChart, LineChart } from 'echarts/charts'
import type { BarSeriesOption, LineSeriesOption } from 'echarts/charts'
import { CanvasRenderer } from 'echarts/renderers'

function useDebounceFn<T extends (...args: any[]) => any>(fn: T, delay: number) {
  let timer: ReturnType<typeof setTimeout> | null = null
  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

echarts.use([GridComponent, BarChart, LineChart, CanvasRenderer])

type EChartsOption = echarts.ComposeOption<GridComponentOption | BarSeriesOption | LineSeriesOption>

interface Props {
  data?: {
    dates: string[]
    values: [string, number][]
  }
}

const props = withDefaults(defineProps<Props>(), {
  data: () => ({
    dates: ['2026-1-19', '2026-1-20', '2026-1-21', '2026-1-22', '2026-1-23', '2026-1-24', '2026-1-25', '2026-1-26', '2026-1-27'],
    values: [
      ['2026-1-19', 200],
      ['2026-1-20', 560],
      ['2026-1-21', 750],
      ['2026-1-22', 580],
      ['2026-1-23', 250],
      ['2026-1-24', 300],
      ['2026-1-25', 450],
      ['2026-1-26', 300],
      ['2026-1-27', 100],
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
      xAxis: {
        type: 'category',
        boundaryGap: false,
        axisLabel: {
          fontSize: 10,
        },
      },
      yAxis: {
        type: 'value',
        boundaryGap: [0, '30%'],
      },
      visualMap: {
        type: 'piecewise',
        show: false,
        dimension: 0,
        seriesIndex: 0,
        pieces: [
          { gt: 1, lt: 3, color: 'rgba(0, 0, 180, 0.4)' },
          { gt: 5, lt: 7, color: 'rgba(0, 0, 180, 0.4)' },
        ],
      },
      series: [
        {
          type: 'line',
          smooth: 0.4,
          symbol: 'none',
          lineStyle: {
            color: '#5470C6',
            width: 2,
          },
          markLine: {
            symbol: ['none', 'none'],
            label: { show: false },
            data: [{ xAxis: 1 }, { xAxis: 3 }, { xAxis: 5 }, { xAxis: 7 }],
          },
          areaStyle: {},
          data: props.data.values,
        },
      ],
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
