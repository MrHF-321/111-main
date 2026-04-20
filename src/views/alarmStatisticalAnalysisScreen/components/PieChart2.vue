<template>
  <div class="chart-wrapper" ref="chartRef"></div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue'
import * as echarts from 'echarts/core'
import { GridComponent } from 'echarts/components'
import type { GridComponentOption } from 'echarts/components'
import { PieChart } from 'echarts/charts'
import type { PieSeriesOption } from 'echarts/charts'
import { CanvasRenderer } from 'echarts/renderers'

function useDebounceFn<T extends (...args: any[]) => any>(fn: T, delay: number) {
  let timer: ReturnType<typeof setTimeout> | null = null
  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

echarts.use([GridComponent, PieChart, CanvasRenderer])

type EChartsOption = echarts.ComposeOption<GridComponentOption | PieSeriesOption>

interface Props {
  data?: { name: string; value: number }[]
}

const props = withDefaults(defineProps<Props>(), {
  data: () => [
    { value: 3500, name: '正常报警' },
    { value: 2800, name: '瞬时报警' },
    { value: 1500, name: '抖动报警' },
    { value: 900, name: '陈旧报警' },
    { value: 500, name: '其他' },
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
      legend: {
        top: 'bottom'
      },
      tooltip: {
        trigger: 'item'
      },
      series: [
        {
          name: '滋扰报警',
          type: 'pie',
          radius: [30, 100],
          center: ['50%', '50%'],
          roseType: 'area',
          itemStyle: {
            borderRadius: 8
          },
          data: props.data
        }
      ]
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
