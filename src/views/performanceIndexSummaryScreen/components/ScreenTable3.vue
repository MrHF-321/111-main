<template>
  <div class="record-table">
    <div class="record-head">
      <span>序号</span>
      <span>时间</span>
      <span>区域</span>
      <span>数量</span>
      <span>持续时间</span>
    </div>

    <div class="row-list">
      <div class="record-row" v-for="(item, index) in data" :key="item.id">
        <div class="record-index">{{ `${index + 1}`.padStart(2, '0') }}</div>
        <div class="record-time">{{ item.time }}</div>
        <div class="record-area">{{ item.area }}</div>
        <div class="record-count"><AnimatedNumber :value="item.count" /></div>
        <div class="record-duration">{{ item.duration }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import AnimatedNumber from './AnimatedNumber.vue'

interface FloodRecord {
  id: number
  time: string
  area: string
  count: number
  duration: string
}

interface Props {
  data?: FloodRecord[]
}

withDefaults(defineProps<Props>(), {
  data: () => [
    { id: 1, time: '2026-01-20 14:30', area: '车间一', count: 85, duration: '15分钟' },
    { id: 2, time: '2026-01-21 09:15', area: '原料仓库', count: 72, duration: '12分钟' },
    { id: 3, time: '2026-01-22 16:45', area: '配电室', count: 65, duration: '18分钟' },
    { id: 4, time: '2026-01-23 11:20', area: '车间二', count: 58, duration: '10分钟' },
    { id: 5, time: '2026-01-24 08:50', area: '办公楼 A', count: 52, duration: '8分钟' },
  ],
})
</script>

<style scoped lang="scss">
.record-table {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.row-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.record-head,
.record-row {
  display: grid;
  grid-template-columns: 70px 1.5fr 1fr 90px 100px;
  gap: 10px;
  align-items: center;
}

.record-head {
  padding: 0 14px 10px;
  color: rgba(208, 233, 255, 0.64);
  font-size: 12px;
  letter-spacing: 0.08em;
}

.record-row {
  padding: 14px;
  border-radius: 16px;
  background: rgba(8, 24, 40, 0.86);
  border: 1px solid rgba(99, 214, 255, 0.08);
  color: #eff8ff;
  font-size: 13px;
  transition: background-color 0.3s ease, border-color 0.3s ease, transform 0.3s ease;
}

.record-index {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, rgba(99, 214, 255, 0.22), rgba(99, 214, 255, 0.08));
  font-weight: 700;
}

.record-count {
  font-size: 20px;
  font-weight: 700;
  color: #ff8d8d;
}

.record-row:hover {
  transform: translateY(-1px);
  border-color: rgba(99, 214, 255, 0.18);
}
</style>
