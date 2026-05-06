<template>
  <div class="bean-form">
    <van-nav-bar 
      :title="isEdit ? '编辑咖啡豆' : '添加咖啡豆'" 
      left-text="返回" 
      @click-left="$router.back" 
    />
    
    <van-form @submit="onSubmit">
      <!-- 图片上传区域 -->
      <div class="upload-section">
        <van-uploader 
          v-model="fileList" 
          max-count="1" 
          upload-text="上传咖啡豆图片"
          :after-read="afterRead"
          :before-delete="beforeDelete"
        />
      </div>

      <!-- 咖啡豆名称 -->
      <van-field 
        v-model="form.name" 
        label="咖啡豆名称" 
        placeholder="如：耶加雪菲 日晒" 
        required
        :rules="[{ required: true, message: '请输入名称' }]"
      />
      
      <!-- 产地 -->
      <van-field 
        v-model="form.origin" 
        label="产地" 
        placeholder="如：埃塞俄比亚" 
      />
      
      <!-- 烘焙度选择 -->
      <van-field 
        v-model="form.roast_level" 
        label="烘焙度" 
        placeholder="选择烘焙度" 
        is-link 
        readonly 
        @click="showRoastPicker = true"
      />
      <van-action-sheet 
        v-model:show="showRoastPicker" 
        :actions="roastOptions" 
        @select="onSelectRoast"
      />

      <!-- 提交按钮 -->
      <div style="margin: 24px 16px;">
        <van-button round block type="primary" native-type="submit" size="large">
          {{ isEdit ? '保存修改' : '添加咖啡豆' }}
        </van-button>
      </div>
    </van-form>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { supabase } from '../supabase'
import { showToast, showConfirmDialog } from 'vant'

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
const isEdit = ref(!!route.params.id)
const showRoastPicker = ref(false)
const fileList = ref([])
const currentImageUrl = ref('')

const roastOptions = [
  { name: '浅烘' },
  { name: '中烘' },
  { name: '深烘' }
]

const form = ref({
  name: '',
  origin: '',
  roast_level: ''
})

const afterRead = async (file) => {
  try {
    const fileExt = file.file.name.split('.').pop()
    const fileName = `${generateUUID()}.${fileExt}`

    const { error: uploadError } = await supabase.storage
      .from('bean-images')
      .upload(fileName, file.file)

    if (uploadError) throw uploadError

    const { data: { publicUrl } } = supabase.storage
      .from('bean-images')
      .getPublicUrl(fileName)

    currentImageUrl.value = publicUrl
    showToast('图片上传成功')
  } catch (error) {
    showToast('图片上传失败: ' + error.message)
  }
}

const beforeDelete = () => {
  return new Promise((resolve) => {
    showConfirmDialog({
      title: '确认删除',
      message: '确定要删除这张图片吗？',
    }).then(() => {
      currentImageUrl.value = ''
      resolve(true)
    }).catch(() => {
      resolve(false)
    })
  })
}

const onSelectRoast = (item) => {
  form.value.roast_level = item.name
  showRoastPicker.value = false
}

const onSubmit = async () => {
  try {
    const payload = {
      ...form.value,
      user_id: generateUUID(),
      image_url: currentImageUrl.value
    }

    let error
    if (isEdit.value) {
      ({ error } = await supabase
        .from('beans')
        .update(payload)
        .eq('id', route.params.id))
    } else {
      ({ error } = await supabase
        .from('beans')
        .insert([payload]))
    }

    if (error) throw error

    showToast(isEdit.value ? '修改成功' : '添加成功')
    router.back()
  } catch (error) {
    showToast('操作失败: ' + error.message)
  }
}

onMounted(async () => {
  if (isEdit.value) {
    const { data, error } = await supabase
      .from('beans')
      .select('*')
      .eq('id', route.params.id)
      .single()

    if (error) {
      showToast('加载失败: ' + error.message)
      router.back()
      return
    }

    form.value = {
      name: data.name,
      origin: data.origin,
      roast_level: data.roast_level
    }
    currentImageUrl.value = data.image_url
    if (data.image_url) {
      fileList.value = [{ url: data.image_url }]
    }
  }
})
</script>

<style scoped>
.upload-section {
  padding: 16px;
  display: flex;
  justify-content: center;
}
</style>