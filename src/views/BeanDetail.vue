<template>
  <div class="bean-detail" v-if="bean">
    <van-nav-bar 
      :title="bean.name" 
      left-text="返回" 
      right-text="编辑"
      @click-left="$router.back"
      @click-right="goToEdit"
    />
    
    <!-- 咖啡豆头部信息 -->
    <div class="bean-header">
      <van-image 
        :src="bean.image_url || 'https://picsum.photos/400/300?coffee'" 
        fit="cover" 
        height="220px"
      />
      <div class="header-info">
        <h1>{{ bean.name }}</h1>
        <div class="meta-tags">
          <van-tag type="primary" plain>{{ bean.origin }}</van-tag>
          <van-tag type="warning" plain>{{ bean.roast_level }}</van-tag>
        </div>
      </div>
    </div>

    <!-- 冲煮方案列表 -->
    <div class="brews-section">
      <div class="section-header">
        <span class="section-title">冲煮记录 ({{ brews.length }})</span>
        <van-button type="primary" size="small" @click="goToAddBrew">+ 记录冲煮</van-button>
      </div>

      <van-empty v-if="brews.length === 0" description="还没有冲煮记录，快去记录第一杯吧~" />

      <div v-else class="brews-list">
        <div 
          v-for="brew in brews" 
          :key="brew.id" 
          class="brew-item"
          @click="goToBrewDetail(brew)"
        >
          <div class="brew-top">
            <div class="brew-grinder">
              <van-icon name="balance" />
              <span>{{ brew.grinder_model || '未记录磨豆机' }}</span>
            </div>
            <div class="brew-time">{{ formatDate(brew.created_at) }}</div>
          </div>
          
          <div class="brew-meta">
            <span>研磨度: {{ brew.grind_size || '未记录' }}</span>
            <span>总时长: {{ brew.total_time }}s</span>
          </div>

          <div class="brew-flavors" v-if="brew.flavor_tags.length > 0">
            <van-tag 
              v-for="tag in brew.flavor_tags.slice(0, 4)" 
              :key="tag" 
              size="small" 
              type="primary"
              plain
            >
              {{ tag }}
            </van-tag>
            <span v-if="brew.flavor_tags.length > 4" class="more-flavors">
              +{{ brew.flavor_tags.length - 4 }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { supabase } from '../supabase'
import { showToast } from 'vant'

const router = useRouter()
const route = useRoute()
const bean = ref(null)
const brews = ref([])

// 获取咖啡豆详情和冲煮记录
const fetchData = async () => {
  try {
    // 1. 获取咖啡豆信息
    const { data: beanData, error: beanError } = await supabase
      .from('beans')
      .select('*')
      .eq('id', route.params.id)
      .single()

    if (beanError) throw beanError
    bean.value = beanData

    // 2. 获取该豆的冲煮记录
    const { data: brewData, error: brewError } = await supabase
      .from('brews')
      .select('*')
      .eq('bean_id', route.params.id)
      .order('created_at', { ascending: false })

    if (brewError) throw brewError
    brews.value = brewData
  } catch (error) {
    showToast('加载失败: ' + error.message)
    router.back()
  }
}

// 格式化日期
const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
}

// 页面跳转
const goToEdit = () => router.push(`/bean/edit/${bean.value.id}`)
const goToAddBrew = () => router.push({ path: '/brew/add', query: { beanId: bean.value.id } })
const goToBrewDetail = (brew) => {
  // 这里可以后续创建冲煮详情页，现在先跳转到一个提示页
  showToast('冲煮详情页开发中，可先去列表页查看')
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.bean-header {
  position: relative;
}
.header-info {
  padding: 16px;
  background: white;
  margin: -20px 12px 0;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.08);
  position: relative;
  z-index: 1;
}
.header-info h1 {
  margin: 0 0 12px;
  font-size: 20px;
}
.meta-tags {
  display: flex;
  gap: 8px;
}

.brews-section {
  padding: 16px;
}
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.section-title {
  font-weight: bold;
  font-size: 16px;
}

.brews-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.brew-item {
  background: white;
  padding: 14px;
  border-radius: 10px;
  box-shadow: 0 1px 6px rgba(0,0,0,0.05);
}
.brew-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.brew-grinder {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #333;
}
.brew-time {
  font-size: 12px;
  color: #999;
}
.brew-meta {
  font-size: 13px;
  color: #666;
  margin-bottom: 10px;
  display: flex;
  gap: 16px;
}
.brew-flavors {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  align-items: center;
}
.more-flavors {
  font-size: 12px;
  color: #999;
}
</style>