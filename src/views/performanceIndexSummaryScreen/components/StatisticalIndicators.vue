<template>
  <div class="indicator-grid">
    <div class="indicator-card" v-for="item in indicatorList" :key="item.label">
      <div class="icon-shell">
        <img :src="item.icon" :alt="item.label" />
      </div>
      <div class="card-main">
        <div class="card-label">{{ item.label }}</div>
        <div class="card-value">
          <AnimatedNumber :value="item.value" :decimals="item.decimals || 0" />
          <span v-if="item.unit" class="card-unit">{{ item.unit }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import icon1 from '@/assets/screen1/icon_ybz@2x.png'
import icon2 from '@/assets/screen1/icon_gk@2x.png'
import icon3 from '@/assets/screen1/icon_ybz_1@2x.png'
import icon4 from '@/assets/screen1/icon_gk_2@2x.png'
import icon5 from '@/assets/screen1/icon_wxhxp@2x.png'
import icon6 from '@/assets/screen1/icon_gk_1@2x.png'
import icon7 from '@/assets/screen1/icon_wxhxp_1@2x.png'
import icon8 from '@/assets/screen1/icon_gk_3@2x.png'
import AnimatedNumber from './AnimatedNumber.vue'

interface Props {
  data?: {
    avgConfirmTime: number
    avgRecoveryTime: number
    confirmTimelyRate: number
    recoveryTimelyRate: number
    alarmCount: number
    instantAlarmCount: number
    jitterAlarmCount: number
    staleAlarmCount: number
  }
}

const props = withDefaults(defineProps<Props>(), {
  data: () => ({
    avgConfirmTime: 120,
    avgRecoveryTime: 30,
    confirmTimelyRate: 95,
    recoveryTimelyRate: 90,
    alarmCount: 1200,
    instantAlarmCount: 50,
    jitterAlarmCount: 80,
    staleAlarmCount: 20,
  }),
})

const indicatorList = computed(() => [
  { icon: icon1, label: '平均确认时长', value: props.data.avgConfirmTime, unit: 's', decimals: 0 },
  { icon: icon2, label: '平均恢复时长', value: props.data.avgRecoveryTime, unit: 'min', decimals: 0 },
  { icon: icon3, label: '确认及时率', value: props.data.confirmTimelyRate, unit: '%', decimals: 0 },
  { icon: icon4, label: '恢复及时率', value: props.data.recoveryTimelyRate, unit: '%', decimals: 0 },
  { icon: icon5, label: '报警数量', value: props.data.alarmCount },
  { icon: icon6, label: '瞬时报警数量', value: props.data.instantAlarmCount },
  { icon: icon7, label: '抖动报警数量', value: props.data.jitterAlarmCount },
  { icon: icon8, label: '陈旧报警数量', value: props.data.staleAlarmCount },
])
</script>

<style scoped lang="scss">
.indicator-grid {
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.indicator-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  min-height: 98px;
  border-radius: 18px;
  border: 1px solid rgba(101, 200, 255, 0.12);
  background: linear-gradient(180deg, rgba(18, 46, 72, 0.88), rgba(7, 22, 40, 0.72));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.03);
}

.icon-shell {
  width: 54px;
  height: 54px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, rgba(99, 214, 255, 0.16), rgba(99, 214, 255, 0.04));
  border: 1px solid rgba(99, 214, 255, 0.22);
}

.icon-shell img {
  width: 32px;
  height: 32px;
  object-fit: contain;
}

.card-main {
  min-width: 0;
}

.card-label {
  font-size: 12px;
  color: rgba(208, 233, 255, 0.72);
  line-height: 1.5;
}

.card-value {
  margin-top: 8px;
  font-size: 28px;
  line-height: 1;
  font-weight: 700;
  color: #f5fbff;
}

.card-unit {
  margin-left: 4px;
  font-size: 12px;
  color: #63d6ff;
}

@media (max-width: 1100px) {
  .indicator-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 767px) {
  .indicator-grid {
    grid-template-columns: 1fr;
  }
}
</style>
