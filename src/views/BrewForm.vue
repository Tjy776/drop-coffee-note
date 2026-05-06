<template>
  <div class="brew-form">
    <van-nav-bar title="记录冲煮" left-text="返回" @click-left="$router.back" />
    
    <van-form @submit="onSubmit">
      <!-- 选择咖啡豆 -->
      <van-field v-model="selectedBeanName" label="咖啡豆" placeholder="选择咖啡豆" is-link readonly @click="showBeanPicker = true" />
      <van-popup v-model:show="showBeanPicker" position="bottom">
        <van-picker :columns="beanOptions" @confirm="onBeanConfirm" @cancel="showBeanPicker = false" />
      </van-popup>

      <!-- 磨豆机信息 -->
      <van-field v-model="form.grinder_model" label="磨豆机型号" placeholder="如：C40" />
      <van-field v-model="form.grind_size" label="研磨度" placeholder="如：中细" />

      <!-- 闷蒸时长 -->
      <van-field v-model="form.bloom_time" label="闷蒸时长" type="number" placeholder="秒" :rules="[{ required: true, message: '请输入闷蒸时长' }]" />

      <!-- 注水分段 -->
      <div class="section-title">注水分段</div>
      <div v-for="(segment, index) in form.water_segments" :key="index" class="segment-row">
        <van-field v-model="segment.time" type="number" placeholder="时长(秒)" style="flex: 1" />
        <van-field v-model="segment.water" type="number" placeholder="水量(ml)" style="flex: 1" />
        <van-button icon="delete" type="danger" size="small" @click="removeSegment(index)" />
      </div>
      <van-button type="primary" size="small" plain block @click="addSegment">+ 添加分段</van-button>

      <!-- 冲煮计时器 -->
      <div class="section-title">冲煮计时</div>
      <BrewTimer 
        :bloom-time="form.bloom_time" 
        :segments="form.water_segments" 
        @complete="onTimerComplete" 
      />

      <!-- 风味选择 -->
      <div class="section-title">风味感受</div>
      <div class="flavor-selector">
        <van-tag 
          v-for="flavor in allFlavors" 
          :key="flavor"
          :type="form.flavor_tags.includes(flavor) ? 'primary' : 'default'"
          @click="toggleFlavor(flavor)"
        >
          {{ flavor }}
        </van-tag>
      </div>

      <!-- 额外笔记 -->
      <van-field v-model="form.notes" label="笔记" type="textarea" placeholder="记录其他感受..." rows="3" />

      <!-- 提交按钮 -->
      <div style="margin: 24px 16px;">
        <van-button round block type="primary" native-type="submit" size="large">
          保存记录
        </van-button>
      </div>
    </van-form>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { supabase } from '../supabase'
import { showToast } from 'vant'
import BrewTimer from '../components/BrewTimer.vue'

// UUID 生成函数
const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

const router = useRouter()
const route = useRoute()
const showBeanPicker = ref(false)
const beans = ref([])
const selectedBeanId = ref('')
const selectedBeanName = ref('')

const allFlavors = ['花香', '果香', '坚果', '巧克力', '焦糖', '茶感', '酸质', '甜感', '苦感', '余韵']

const form = ref({
  grinder_model: '',
  grind_size: '',
  bloom_time: 30,
  water_segments: [
    { time: 30, water: 50 },
    { time: 60, water: 100 }
  ],
  flavor_tags: [],
  notes: ''
})

const beanOptions = ref([])

onMounted(async () => {
  const { data } = await supabase.from('beans').select('*').order('created_at', { ascending: false })
  beans.value = data
  beanOptions.value = data.map(bean => ({ text: bean.name, value: bean.id }))
  
  if (route.query.beanId) {
    const bean = data.find(b => b.id === route.query.beanId)
    if (bean) {
      selectedBeanId.value = bean.id
      selectedBeanName.value = bean.name
    }
  }
})

const onBeanConfirm = ({ selectedOptions }) => {
  selectedBeanId.value = selectedOptions[0].value
  selectedBeanName.value = selectedOptions[0].text
  showBeanPicker.value = false
}

const addSegment = () => {
  form.value.water_segments.push({ time: 30, water: 50 })
}

const removeSegment = (index) => {
  form.value.water_segments.splice(index, 1)
}

const toggleFlavor = (flavor) => {
  const index = form.value.flavor_tags.indexOf(flavor)
  if (index > -1) {
    form.value.flavor_tags.splice(index, 1)
  } else {
    form.value.flavor_tags.push(flavor)
  }
}

const onTimerComplete = () => {
  showToast('冲煮完成！')
}

const onSubmit = async () => {
  if (!selectedBeanId.value) {
    showToast('请选择咖啡豆')
    return
  }

  const totalTime = form.value.bloom_time + form.value.water_segments.reduce((sum, s) => sum + s.time, 0)

  const { error } = await supabase.from('brews').insert([{
    ...form.value,
    bean_id: selectedBeanId.value,
    total_time: totalTime,
    user_id: generateUUID()
  }])

  if (error) {
    showToast('保存失败: ' + error.message)
  } else {
    showToast('保存成功')
    router.back()
  }
}
</script>

<style scoped>
.section-title {
  padding: 12px 16px;
  font-weight: bold;
  background: #f5f5f5;
  color: #333;
  margin-top: 16px;
}
.segment-row {
  display: flex;
  align-items: center;
  padding: 0 16px;
}
.flavor-selector {
  padding: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
</style>