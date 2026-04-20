<template>
  <div class="metric-table">
    <div class="table-head">
      <span>指标项</span>
      <span>统计值</span>
      <span>目标值</span>
      <span>最大值</span>
      <span>环比</span>
    </div>

    <div class="row-list">
      <div class="table-row" v-for="item in rows" :key="item.key">
        <div class="cell cell-name">{{ item.label }}</div>
        <div class="cell cell-main" :style="{ color: getValueColor(item.value, item.threshold) }">
          <AnimatedNumber :value="item.value" :decimals="item.decimals" />
        </div>
        <div class="cell">{{ item.target }}</div>
        <div class="cell">{{ item.max }}</div>
        <div class="cell">
          <span class="trend" :class="item.isUp ? 'up' : 'down'">
            {{ item.isUp ? 'UP' : 'DOWN' }} <AnimatedNumber :value="item.change" suffix="%" />
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import AnimatedNumber from './AnimatedNumber.vue'

interface RateItem {
  value: number
  target: string
  max: string
  change: number
  isUp: boolean
}

interface Props {
  data?: {
    dailyAvgAlarm: RateItem
    hourlyAvgAlarm: RateItem
    tenMinAvgAlarm: RateItem
    tenMinPeakAlarm: RateItem
  }
}

const props = withDefaults(defineProps<Props>(), {
  data: () => ({
    dailyAvgAlarm: { value: 46, target: '<150', max: '<288', change: 5, isUp: true },
    hourlyAvgAlarm: { value: 11.93, target: '<6', max: '<12', change: 2, isUp: false },
    tenMinAvgAlarm: { value: 5.46, target: '<2', max: '<8', change: 1, isUp: false },
    tenMinPeakAlarm: { value: 46, target: '/', max: '<10', change: 1, isUp: false },
  }),
})

const rows = computed(() => [
  { key: 'daily', label: '天平均报警数', threshold: 150, decimals: 0, ...props.data.dailyAvgAlarm },
  { key: 'hourly', label: '小时平均报警数', threshold: 6, decimals: 2, ...props.data.hourlyAvgAlarm },
  { key: 'tenMinAvg', label: '10分钟平均报警数', threshold: 2, decimals: 2, ...props.data.tenMinAvgAlarm },
  { key: 'tenMinPeak', label: '10分钟峰值报警数', threshold: 10, decimals: 0, ...props.data.tenMinPeakAlarm },
])

const getValueColor = (value: number, threshold: number) => (value > threshold ? '#ff8d8d' : '#52ffb8')
</script>

<style scoped lang="scss">
.metric-table {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.row-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.table-head,
.table-row {
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr 1fr 1fr;
  gap: 10px;
  align-items: center;
}

.table-head {
  padding: 0 14px 10px;
  color: rgba(208, 233, 255, 0.64);
  font-size: 12px;
  letter-spacing: 0.08em;
}

.table-row {
  padding: 14px;
  border-radius: 16px;
  background: rgba(8, 24, 40, 0.86);
  border: 1px solid rgba(99, 214, 255, 0.08);
  transition: background-color 0.3s ease, border-color 0.3s ease, transform 0.3s ease;
}

.cell {
  color: #eff8ff;
  font-size: 13px;
}

.cell-name {
  font-weight: 600;
}

.cell-main {
  font-size: 20px;
  font-weight: 700;
}

.trend {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 82px;
  height: 30px;
  padding: 0 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  gap: 4px;
}

.trend.up {
  color: #ff9d8f;
  background: rgba(255, 123, 123, 0.12);
}

.trend.down {
  color: #52ffb8;
  background: rgba(82, 255, 184, 0.12);
}

.table-row:hover {
  transform: translateY(-1px);
  border-color: rgba(99, 214, 255, 0.18);
}
</style>
