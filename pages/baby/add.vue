<template>
  <view class="container">
    <view class="form-section">
      <view class="form-item">
        <text class="form-label">姓名</text>
        <input v-model="name" placeholder="宝宝的名字" class="form-input" />
      </view>

      <view class="form-item">
        <text class="form-label">性别</text>
        <view class="gender-row">
          <view class="gender-btn" :class="{ active: gender === 1 }" @click="gender = 1">
            <text>👦 男宝</text>
          </view>
          <view class="gender-btn" :class="{ active: gender === 0 }" @click="gender = 0">
            <text>👧 女宝</text>
          </view>
        </view>
      </view>

      <view class="form-item">
        <text class="form-label">生日</text>
        <picker mode="date" :value="birthday" @change="onDateChange">
          <view class="form-input picker">{{ birthday || '请选择生日' }}</view>
        </picker>
      </view>

      <view class="form-item">
        <text class="form-label">头像</text>
        <view class="avatar-section">
          <view class="avatar-grid">
            <view v-for="(a, idx) in avatarList" :key="idx" class="avatar-option" :class="{ active: avatar === a }" @click="avatar = a">
              <image :src="a" class="avatar-img" mode="aspectFill" />
            </view>
            <!-- <view class="avatar-option upload">
              <text class="upload-icon">📷</text>
              <text class="upload-text">自定义</text>
              <view class="file-cover" v-html="fileInputHtml"></view>
            </view> -->
          </view>
        </view>
      </view>
    </view>

    <view class="submit-btn" @click="submit">
      <text>{{ isEdit ? '更新' : '保存' }}</text>
    </view>

    <view v-if="isEdit" class="delete-btn" @click="deleteBaby">
      <text>删除宝宝</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useBabyStore } from '@/stores/baby'

const BOY_AVATARS = [
  '/static/avatars/boy/star.png',
  '/static/avatars/boy/sprout.png',
  '/static/avatars/boy/sun.png',
  '/static/avatars/boy/ocean.png',
  '/static/avatars/boy/rocket.png'
]
const GIRL_AVATARS = [
  '/static/avatars/girl/cherry.png',
  '/static/avatars/girl/crown.png',
  '/static/avatars/girl/butterfly.png',
  '/static/avatars/girl/flower.png',
  '/static/avatars/girl/ribbon.png'
]

const babyStore = useBabyStore()

const editId = ref('')
const isEdit = computed(() => !!editId.value)
const name = ref('')
const gender = ref(1)
const birthday = ref('')
const avatarList = computed(() => gender.value === 1 ? BOY_AVATARS : GIRL_AVATARS)
const avatar = ref(BOY_AVATARS[Math.floor(Math.random() * BOY_AVATARS.length)])

onLoad((query) => {
  if (query.id) {
    editId.value = query.id
    const baby = babyStore.babies.find(b => b._id === query.id)
    if (baby) {
      name.value = baby.name
      gender.value = baby.gender
      birthday.value = baby.birthday
      avatar.value = baby.avatar || ''
      uni.setNavigationBarTitle({ title: '编辑宝宝' })
    }
  }
})

watch(gender, (g) => {
  const list = g === 1 ? BOY_AVATARS : GIRL_AVATARS
  if (!list.includes(avatar.value)) {
    avatar.value = list[Math.floor(Math.random() * list.length)]
  }
})

const onDateChange = (e) => {
  birthday.value = e.detail.value
}

// 自定义头像：暂时禁用
// const fileInputHtml = '<input type="file" accept="image/*" id="avatarFileInput" style="position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;cursor:pointer;z-index:99;font-size:0;">'

// const handleFileChange = (e) => {
//   if (e.target.id !== 'avatarFileInput') return
//   const file = e.target.files?.[0]
//   if (!file) return
//   const reader = new FileReader()
//   reader.onload = (ev) => { avatar.value = ev.target.result }
//   reader.readAsDataURL(file)
//   e.target.value = ''
// }

// onMounted(() => {
//   document.addEventListener('change', handleFileChange)
// })

// onUnmounted(() => {
//   document.removeEventListener('change', handleFileChange)
// })

const submit = async () => {
  if (!name.value || !birthday.value) {
    uni.showToast({ title: '请填写姓名和生日', icon: 'none' })
    return
  }
  uni.showLoading({ title: '保存中...' })
  try {
    const data = {
      name: name.value,
      gender: gender.value,
      birthday: birthday.value,
      avatar: avatar.value
    }
    if (isEdit.value) {
      await babyStore.updateBaby(editId.value, data)
      uni.showToast({ title: '更新成功', icon: 'success' })
    } else {
      await babyStore.addBaby(data)
      uni.showToast({ title: '添加成功', icon: 'success' })
    }
    setTimeout(() => uni.navigateBack(), 1500)
  } catch (e) {
    uni.showToast({ title: isEdit.value ? '更新失败' : '添加失败', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

const deleteBaby = () => {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除"${name.value}"吗？相关数据将无法恢复。`,
    confirmColor: '#FF4D4F',
    success: async (res) => {
      if (res.confirm) {
        uni.showLoading({ title: '删除中...' })
        try {
          await babyStore.deleteBaby(editId.value)
          uni.showToast({ title: '已删除', icon: 'success' })
          setTimeout(() => uni.navigateBack(), 1500)
        } catch (e) {
          uni.showToast({ title: '删除失败', icon: 'none' })
        } finally {
          uni.hideLoading()
        }
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.container { min-height: 100vh; background: #F8F8F8; padding: 20rpx; }
.form-section { background: #FFF; border-radius: 16rpx; padding: 24rpx; margin-bottom: 20rpx; }
.form-item { margin-bottom: 24rpx; }
.form-label { font-size: 28rpx; color: #333; margin-bottom: 12rpx; display: block; }
.form-input { height: 80rpx; background: #F8F8F8; border-radius: 12rpx; padding: 0 24rpx; font-size: 28rpx; &.picker { line-height: 80rpx; color: #333; } }
.gender-row { display: flex; gap: 20rpx; }
.gender-btn { flex: 1; height: 80rpx; background: #F8F8F8; border-radius: 12rpx; display: flex; align-items: center; justify-content: center; font-size: 28rpx; &.active { background: #FFE8F0; color: #FF6B9D; } }
.avatar-section { margin-top: 12rpx; }
.avatar-grid { display: flex; flex-wrap: wrap; gap: 16rpx; }
.avatar-option { width: 120rpx; height: 120rpx; border-radius: 60rpx; overflow: hidden; border: 4rpx solid transparent; display: flex; align-items: center; justify-content: center; background: #F8F8F8; flex-direction: column; position: relative; &.active { border-color: #FF6B9D; box-shadow: 0 0 0 4rpx rgba(255,107,157,0.3); } &.upload { border: 2rpx dashed #CCC; } }
.file-cover { position: absolute; left: 0; top: 0; width: 100%; height: 100%; z-index: 99; }
.avatar-img { width: 120rpx; height: 120rpx; }
.upload-icon { font-size: 32rpx; }
.upload-text { font-size: 18rpx; color: #999; }
.submit-btn { background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%); border-radius: 16rpx; padding: 32rpx; text-align: center; color: #FFF; font-size: 32rpx; font-weight: bold; }
.delete-btn { border-radius: 16rpx; padding: 32rpx; text-align: center; color: #FF4D4F; font-size: 28rpx; margin-top: 20rpx; background: #FFF; }
</style>
