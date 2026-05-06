<template>
  <div class="brew-timer">
    <div class="timer-display">
      <div class="time">{{ formatTime(currentTime) }}</div>
      <div class="stage">{{ currentStage }}</div>
    </div>

    <div class="progress-bar">
      <div class="progress" :style="{ width: progress + '%' }"></div>
    </div>

    <div class="controls">
      <van-button v-if="!isRunning" type="primary" size="large" @click="startTimer">开始冲煮</van-button>
      <van-button v-else type="danger" size="large" @click="stopTimer">停止</van-button>
    </div>

    <div class="segments">
      <div v-for="(segment, index) in segments" :key="index" class="segment" :class="{ active: currentSegmentIndex === index }">
        <div class="segment-time">{{ segment.time }}s</div>
        <div class="segment-water">{{ segment.water }}ml</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'

const props = defineProps({
  bloomTime: { type: Number, default: 30 },
  segments: { type: Array, default: () => [] }
})

const emit = defineEmits(['complete'])

const currentTime = ref(0)
const isRunning = ref(false)
const currentStage = ref('准备开始')
const currentSegmentIndex = ref(-1)
let timer = null

const totalTime = computed(() => {
  return props.bloomTime + props.segments.reduce((sum, s) => sum + s.time, 0)
})

const progress = computed(() => {
  return (currentTime.value / totalTime.value) * 100
})

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

const startTimer = () => {
  isRunning.value = true
  currentTime.value = 0
  currentStage.value = '闷蒸中...'
  currentSegmentIndex.value = -1

  timer = setInterval(() => {
    currentTime.value++

    // 闷蒸阶段
    if (currentTime.value <= props.bloomTime) {
      currentStage.value = '闷蒸中...'
    } 
    // 分段注水阶段
    else {
      const elapsedAfterBloom = currentTime.value - props.bloomTime
      let accumulatedTime = 0
      
      for (let i = 0; i < props.segments.length; i++) {
        accumulatedTime += props.segments[i].time
        if (elapsedAfterBloom <= accumulatedTime) {
          currentSegmentIndex.value = i
          currentStage.value = `注水 ${i + 1}`
          break
        }
      }
    }

    // 计时结束
    if (currentTime.value >= totalTime.value) {
      stopTimer()
      emit('complete')
    }
  }, 1000)
}

const stopTimer = () => {
  isRunning.value = false
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

onUnmounted(() => {
  stopTimer()
})
</script>

<style scoped>
.brew-timer {
  padding: 20px;
  text-align: center;
  background: white;
  border-radius: 12px;
  margin: 16px;
}
.timer-display {
  margin-bottom: 20px;
}
.time {
  font-size: 48px;
  font-weight: bold;
  color: #333;
}
.stage {
  font-size: 18px;
  color: #666;
  margin-top: 8px;
}
.progress-bar {
  height: 8px;
  background: #eee;
  border-radius: 4px;
  margin-bottom: 20px;
  overflow: hidden;
}
.progress {
  height: 100%;
  background: #07c160;
  transition: width 0.3s;
}
.segments {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 20px;
  flex-wrap: wrap;
}
.segment {
  padding: 10px 15px;
  background: #f5f5f5;
  border-radius: 8px;
  font-size: 14px;
}
.segment.active {
  background: #07c160;
  color: white;
}
</style>