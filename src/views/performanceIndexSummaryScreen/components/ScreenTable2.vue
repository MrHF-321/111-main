<template>
  <div class="metric-table">
    <div class="table-head">
      <span>指标项</span>
      <span>统计值</span>
      <span>目标值</span>
      <span>环比</span>
    </div>

    <div class="row-list">
      <div class="table-row" v-for="item in rows" :key="item.key">
        <div class="cell cell-name">{{ item.label }}</div>
        <div class="cell cell-main" :class="{ positive: item.isRate }">
          <AnimatedNumber :value="item.value" :decimals="item.decimals" :suffix="item.suffix" />
        </div>
        <div class="cell">{{ item.target }}</div>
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

interface IndexItem {
  value: number
  target: string
  change: number
  isUp: boolean
}

interface Props {
  data?: {
    confirmTimelyRate: IndexItem
    recoveryTimelyRate: IndexItem
    avgConfirmTime: IndexItem
    avgRecoveryTime: IndexItem
  }
}

const props = withDefaults(defineProps<Props>(), {
  data: () => ({
    confirmTimelyRate: { value: 95, target: '>90%', change: 3, isUp: true },
    recoveryTimelyRate: { value: 90, target: '>85%', change: 2, isUp: true },
    avgConfirmTime: { value: 120, target: '<180s', change: 5, isUp: false },
    avgRecoveryTime: { value: 30, target: '<60min', change: 2, isUp: false },
  }),
})

const rows = computed(() => [
  {
    key: 'confirmRate',
    label: '确认及时率',
    value: props.data.confirmTimelyRate.value,
    target: props.data.confirmTimelyRate.target,
    change: props.data.confirmTimelyRate.change,
    isUp: props.data.confirmTimelyRate.isUp,
    isRate: true,
    decimals: 0,
    suffix: '%',
  },
  {
    key: 'recoveryRate',
    label: '恢复及时率',
    value: props.data.recoveryTimelyRate.value,
    target: props.data.recoveryTimelyRate.target,
    change: props.data.recoveryTimelyRate.change,
    isUp: props.data.recoveryTimelyRate.isUp,
    isRate: true,
    decimals: 0,
    suffix: '%',
  },
  {
    key: 'confirmTime',
    label: '平均确认时长',
    value: props.data.avgConfirmTime.value,
    target: props.data.avgConfirmTime.target,
    change: props.data.avgConfirmTime.change,
    isUp: props.data.avgConfirmTime.isUp,
    isRate: false,
    decimals: 0,
    suffix: 's',
  },
  {
    key: 'recoveryTime',
    label: '平均恢复时长',
    value: props.data.avgRecoveryTime.value,
    target: props.data.avgRecoveryTime.target,
    change: props.data.avgRecoveryTime.change,
    isUp: props.data.avgRecoveryTime.isUp,
    isRate: false,
    decimals: 0,
    suffix: 'min',
  },
])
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
  grid-template-columns: 1.5fr 1fr 1fr 1fr;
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
  color: #f7fbff;
}

.cell-main.positive {
  color: #52ffb8;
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
