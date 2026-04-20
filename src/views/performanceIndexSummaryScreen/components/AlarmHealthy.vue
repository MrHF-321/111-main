<template>
  <div class="healthy-wrap">
    <div class="score-orbit">
      <div class="orbit-ring" :style="{ background: ringBackground }"></div>
      <div class="orbit-core">
        <div class="score-label">System Health</div>
        <div class="score-value"><AnimatedNumber :value="data.score" /></div>
        <div class="score-level" :class="levelClass">{{ data.level }}</div>
      </div>
    </div>

    <div class="detail-list">
      <div class="detail-card">
        <span class="detail-name">健康评分</span>
        <span class="detail-value"><AnimatedNumber :value="data.score" suffix=" 分" /></span>
      </div>
      <div class="detail-card">
        <span class="detail-name">健康等级</span>
        <span class="detail-value" :class="levelClass">{{ data.level }}</span>
      </div>
      <div class="detail-card">
        <span class="detail-name">风险提示</span>
        <span class="detail-value detail-text">{{ riskText }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import AnimatedNumber from './AnimatedNumber.vue'

interface Props {
  data?: {
    score: number
    level: string
  }
}

const props = withDefaults(defineProps<Props>(), {
  data: () => ({
    score: 85,
    level: '良好',
  }),
})

const ringBackground = computed(() => {
  const angle = Math.max(0, Math.min(360, props.data.score * 3.6))
  return `conic-gradient(#63d6ff 0deg, #63d6ff ${angle}deg, rgba(99, 214, 255, 0.08) ${angle}deg, rgba(99, 214, 255, 0.08) 360deg)`
})

const levelClass = computed(() => {
  if (props.data.level === '优秀') return 'excellent'
  if (props.data.level === '良好') return 'good'
  if (props.data.level === '一般') return 'normal'
  return 'poor'
})

const riskText = computed(() => {
  if (props.data.score >= 90) return '当前系统稳定，建议保持现有报警策略。'
  if (props.data.score >= 80) return '存在局部波动，建议关注高频报警点位。'
  if (props.data.score >= 70) return '处理效率承压，建议优化确认与恢复流程。'
  return '风险偏高，建议尽快排查关键设备和规则。'
})
</script>

<style scoped lang="scss">
.healthy-wrap {
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  align-items: center;
  gap: 18px;
}

.score-orbit {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 240px;
}

.orbit-ring {
  width: 220px;
  height: 220px;
  border-radius: 50%;
  box-shadow: 0 0 40px rgba(99, 214, 255, 0.12), inset 0 0 22px rgba(99, 214, 255, 0.18);
}

.orbit-core {
  position: absolute;
  width: 170px;
  height: 170px;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(circle at 30% 30%, rgba(99, 214, 255, 0.16), transparent 45%),
    linear-gradient(180deg, #0b2036, #081726);
  border: 1px solid rgba(99, 214, 255, 0.16);
}

.score-label {
  font-size: 12px;
  color: rgba(208, 233, 255, 0.68);
}

.score-value {
  margin-top: 8px;
  font-size: 56px;
  font-weight: 800;
  line-height: 1;
  color: #f7fbff;
}

.score-level {
  margin-top: 10px;
  padding: 6px 16px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
  background: rgba(99, 214, 255, 0.1);
  color: #63d6ff;
}

.detail-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px 16px;
  border-radius: 16px;
  background: rgba(9, 26, 44, 0.8);
  border: 1px solid rgba(97, 186, 255, 0.1);
}

.detail-name {
  font-size: 12px;
  color: rgba(208, 233, 255, 0.68);
}

.detail-value {
  font-size: 20px;
  font-weight: 700;
  color: #f7fbff;
}

.detail-text {
  font-size: 14px;
  line-height: 1.6;
  font-weight: 500;
}

.excellent {
  color: #52ffb8;
}

.good {
  color: #63d6ff;
}

.normal {
  color: #ffd56a;
}

.poor {
  color: #ff7b7b;
}

@media (max-width: 767px) {
  .healthy-wrap {
    grid-template-columns: 1fr;
  }
}
</style>
