<template>
  <span>{{ displayText }}</span>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

interface Props {
  value: number | string
  duration?: number
  decimals?: number
  suffix?: string
}

const props = withDefaults(defineProps<Props>(), {
  duration: 900,
  decimals: 0,
  suffix: '',
})

const current = ref(0)
let frameId = 0

const targetNumber = computed(() => {
  const numeric = Number(props.value)
  return Number.isFinite(numeric) ? numeric : 0
})

const animateTo = (target: number) => {
  cancelAnimationFrame(frameId)
  const start = current.value
  const delta = target - start
  const startTime = performance.now()

  const step = (now: number) => {
    const progress = Math.min((now - startTime) / props.duration, 1)
    const eased = 1 - Math.pow(1 - progress, 3)
    current.value = start + delta * eased
    if (progress < 1) {
      frameId = requestAnimationFrame(step)
    }
  }

  frameId = requestAnimationFrame(step)
}

watch(
  targetNumber,
  value => {
    animateTo(value)
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  cancelAnimationFrame(frameId)
})

const displayText = computed(() => `${current.value.toFixed(props.decimals)}${props.suffix}`)
</script>
