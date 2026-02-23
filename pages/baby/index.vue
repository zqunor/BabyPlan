<template>
  <view class="container">
    <view class="baby-list">
      <view
        v-for="baby in babies"
        :key="baby._id"
        class="baby-card"
        @click="selectBaby(baby._id)"
      >
        <image v-if="baby.avatar" :src="baby.avatar" class="baby-avatar" />
        <view v-else class="baby-avatar-placeholder">
          <text>{{ baby.gender === 0 ? '👧' : '👦' }}</text>
        </view>
        <view class="baby-info">
          <text class="baby-name">{{ baby.name }}</text>
          <text class="baby-age">{{ calculateAge(baby.birthday) }}</text>
        </view>
        <text v-if="baby._id === currentBabyId" class="check-icon">✓</text>
        <view class="edit-btn" @click.stop="editBaby(baby._id)">
          <text>编辑</text>
        </view>
      </view>
    </view>

    <view class="add-baby-btn" @click="addBaby">
      <text>+ 添加宝宝</text>
    </view>

    <view class="menu-list">
      <view class="menu-item" @click="goToSettings">
        <text class="menu-icon">⚙️</text>
        <text class="menu-text">设置</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="goToAbout">
        <text class="menu-icon">ℹ️</text>
        <text class="menu-text">关于</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item logout" @click="handleLogout">
        <text class="menu-icon">🚪</text>
        <text class="menu-text">退出登录</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useBabyStore } from '@/stores/baby'
import { useUserStore } from '@/stores/user'
import { calculateAge } from '@/utils/constants'

const babyStore = useBabyStore()
const userStore = useUserStore()

const babies = computed(() => babyStore.babies)
const currentBabyId = computed(() => babyStore.currentBabyId)

const selectBaby = (id) => {
  babyStore.setCurrentBaby(id)
  uni.showToast({ title: '已切换', icon: 'success' })
}

const addBaby = () => {
  uni.navigateTo({ url: '/pages/baby/add' })
}

const editBaby = (id) => {
  uni.navigateTo({ url: `/pages/baby/add?id=${id}` })
}

const goToSettings = () => {
  uni.navigateTo({ url: '/pages/settings/index' })
}

const goToAbout = () => {
  uni.navigateTo({ url: '/pages/about/index' })
}

const handleLogout = () => {
  uni.showModal({
    title: '提示',
    content: '确定退出登录吗？',
    success: (res) => {
      if (res.confirm) userStore.logout()
    }
  })
}
</script>

<style lang="scss" scoped>
.container { min-height: 100vh; background: #F8F8F8; padding: 20rpx; }
.baby-list { margin-bottom: 20rpx; }
.baby-card { background: #FFF; border-radius: 16rpx; padding: 24rpx; margin-bottom: 12rpx; display: flex; align-items: center; }
.baby-avatar { width: 80rpx; height: 80rpx; border-radius: 40rpx; margin-right: 20rpx; }
.baby-avatar-placeholder { width: 80rpx; height: 80rpx; border-radius: 40rpx; margin-right: 20rpx; background: #FFE8F0; display: flex; align-items: center; justify-content: center; font-size: 40rpx; }
.baby-info { flex: 1; display: flex; flex-direction: column; }
.baby-name { font-size: 32rpx; font-weight: bold; color: #333; margin-bottom: 8rpx; }
.baby-age { font-size: 24rpx; color: #999; }
.check-icon { font-size: 32rpx; color: #FF6B9D; margin-right: 16rpx; }
.edit-btn { padding: 8rpx 20rpx; border-radius: 8rpx; background: #F8F8F8; font-size: 24rpx; color: #666; }
.add-baby-btn { background: #FFF; border-radius: 16rpx; padding: 32rpx; text-align: center; color: #FF6B9D; font-size: 28rpx; margin-bottom: 20rpx; border: 2rpx dashed #FF6B9D; }
.menu-list { background: #FFF; border-radius: 16rpx; padding: 0 24rpx; }
.menu-item { display: flex; align-items: center; padding: 32rpx 0; border-bottom: 1rpx solid #F0F0F0; &:last-child { border-bottom: none; } &.logout .menu-text { color: #FF4D4F; } }
.menu-icon { font-size: 32rpx; margin-right: 20rpx; }
.menu-text { flex: 1; font-size: 28rpx; color: #333; }
.menu-arrow { font-size: 48rpx; color: #CCC; }
</style>
