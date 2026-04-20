<template>
  <div class="chart-wrapper" ref="chartRef"></div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue'
import * as echarts from 'echarts/core'
import { GridComponent } from 'echarts/components'
import type { GridComponentOption } from 'echarts/components'
import { BarChart } from 'echarts/charts'
import type { BarSeriesOption } from 'echarts/charts'
import { CanvasRenderer } from 'echarts/renderers'

function useDebounceFn<T extends (...args: any[]) => any>(fn: T, delay: number) {
  let timer: ReturnType<typeof setTimeout> | null = null
  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

echarts.use([GridComponent, BarChart, CanvasRenderer])

type EChartsOption = echarts.ComposeOption<GridComponentOption | BarSeriesOption>

interface Props {
  data?: { name: string; value: number }[]
}

const props = withDefaults(defineProps<Props>(), {
  data: () => [
    { name: 'TI-102', value: 320 },
    { name: 'PI-203', value: 180 },
    { name: 'FI-304', value: 140 },
    { name: 'LI-405', value: 100 },
    { name: 'TI-506', value: 70 }
  ]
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
        axisPointer: {
          type: 'shadow'
        }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: '8%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: props.data.map(item => item.name),
        axisLabel: {
          interval: 0,
          rotate: 0,
          fontSize: 10,
        },
      },
      yAxis: {
        type: 'value',
      },
      series: [
        {
          data: props.data.map(item => item.value),
          type: 'bar',
          showBackground: true,
          backgroundStyle: {
            color: 'rgba(180, 180, 180, 0.2)',
          },
          itemStyle: {
            color: '#E6A23C',
          },
          barWidth: '40%',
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
