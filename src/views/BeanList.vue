<template>
  <div class="bean-list">
    <van-nav-bar title="我的咖啡豆" right-text="添加" @click-right="goToAdd" />
    
    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <van-empty v-if="beans.length === 0 && !loading" description="还没有咖啡豆，快去添加吧~" />
      
      <van-grid :column-num="2" gutter="12" style="padding: 12px;">
        <van-grid-item 
          v-for="bean in beans" 
          :key="bean.id" 
          @click="goToDetail(bean)"
        >
          <div class="bean-card">
            <van-image 
              :src="bean.image_url || 'https://picsum.photos/200/200?coffee'" 
              fit="cover" 
              height="140px"
              round="8"
            />
            <div class="bean-info">
              <div class="bean-name">{{ bean.name }}</div>
              <div class="bean-meta">
                <span>{{ bean.origin }}</span>
                <span>{{ bean.roast_level }}</span>
              </div>
            </div>
          </div>
        </van-grid-item>
      </van-grid>
    </van-pull-refresh>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../supabase'
import { showToast } from 'vant'

const router = useRouter()
const beans = ref([])
const loading = ref(false)
const refreshing = ref(false)

// 获取咖啡豆列表
const fetchBeans = async () => {
  loading.value = true
  const { data, error } = await supabase
    .from('beans')
    .select('*')
    .order('created_at', { ascending: false })
  
  if (error) {
    showToast('获取失败: ' + error.message)
  } else {
    beans.value = data
  }
  loading.value = false
  refreshing.value = false
}

// 下拉刷新
const onRefresh = () => {
  fetchBeans()
}

// 页面跳转
const goToAdd = () => router.push('/bean/add')
const goToDetail = (bean) => router.push(`/bean/detail/${bean.id}`)

onMounted(() => {
  fetchBeans()
})
</script>

<style scoped>
.bean-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}
.bean-info {
  padding: 10px;
  text-align: left;
}
.bean-name {
  font-weight: bold;
  font-size: 15px;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.bean-meta {
  font-size: 12px;
  color: #999;
  display: flex;
  justify-content: space-between;
}
</style>