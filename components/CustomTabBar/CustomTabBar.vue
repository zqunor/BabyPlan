<template>
  <view class="tabbar-placeholder" />

  <!-- FAB Popup Mask -->
  <view v-if="showPopup" class="fab-mask" @click="closePopup">
    <view class="fab-actions" @click.stop>
      <view class="fab-action" @click="goExpense">
        <view class="fab-action-icon expense-bg">
          <image src="/static/icons/wallet.svg" class="fab-svg" />
        </view>
        <text class="fab-action-label">记账</text>
      </view>
      <view class="fab-action" @click="goMilestone">
        <view class="fab-action-icon milestone-bg">
          <image src="/static/icons/growth.svg" class="fab-svg" />
        </view>
        <text class="fab-action-label">成长</text>
      </view>
    </view>
  </view>

  <!-- Custom Tabbar -->
  <view class="custom-tabbar">
    <view class="tabbar-bg">
      <view class="tab-item" @click="switchTab(0)">
        <image :src="current === 0 ? '/static/tabbar/home-active.png' : '/static/tabbar/home.png'" class="tab-icon" />
        <text class="tab-label" :class="{ active: current === 0 }">首页</text>
        <view v-if="current === 0" class="tab-dot" />
      </view>

      <view class="tab-item" @click="switchTab(1)">
        <image :src="current === 1 ? '/static/tabbar/milestone-active.png' : '/static/tabbar/milestone.png'" class="tab-icon" />
        <text class="tab-label" :class="{ active: current === 1 }">成长</text>
        <view v-if="current === 1" class="tab-dot" />
      </view>

      <!-- Center FAB -->
      <view class="tab-item fab-slot" @click="togglePopup">
        <view class="fab-btn" :class="{ active: showPopup }">
          <text class="fab-plus" :class="{ rotated: showPopup }">+</text>
        </view>
      </view>

      <view class="tab-item" @click="switchTab(2)">
        <image :src="current === 2 ? '/static/tabbar/statistics-active.png' : '/static/tabbar/statistics.png'" class="tab-icon" />
        <text class="tab-label" :class="{ active: current === 2 }">统计</text>
        <view v-if="current === 2" class="tab-dot" />
      </view>

      <view class="tab-item" @click="switchTab(3)">
        <image :src="current === 3 ? '/static/tabbar/mine-active.png' : '/static/tabbar/mine.png'" class="tab-icon" />
        <text class="tab-label" :class="{ active: current === 3 }">我的</text>
        <view v-if="current === 3" class="tab-dot" />
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const props = defineProps({
  current: { type: Number, default: 0 }
})

onMounted(() => {
  uni.hideTabBar({ animation: false })
})

const showPopup = ref(false)

const tabPages = [
  '/pages/index/index',
  '/pages/milestone/index',
  '/pages/statistics/index',
  '/pages/baby/index'
]

const switchTab = (idx) => {
  if (idx === props.current) return
  uni.switchTab({ url: tabPages[idx] })
}

const togglePopup = () => { showPopup.value = !showPopup.value }
const closePopup = () => { showPopup.value = false }
const goExpense = () => {
  showPopup.value = false
  uni.navigateTo({ url: '/pages/expense/index' })
}
const goMilestone = () => {
  showPopup.value = false
  uni.navigateTo({ url: '/pages/milestone/add' })
}
</script>

<style lang="scss" scoped>
.tabbar-placeholder {
  height: calc(120rpx + env(safe-area-inset-bottom));
}

.custom-tabbar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 999;
}

.tabbar-bg {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  height: 120rpx;
  padding-bottom: env(safe-area-inset-bottom);
  background: #ffffff;
  border-radius: 32rpx 32rpx 0 0;
  box-shadow: 0 -4rpx 24rpx rgba(0, 0, 0, 0.05);
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 120rpx;
  position: relative;
  gap: 4rpx;
}

.tab-icon {
  width: 48rpx;
  height: 48rpx;
}

.tab-label {
  font-size: 22rpx;
  color: #9ca3af;
  font-weight: 500;
  transition: color 0.2s;
  &.active { color: #FF6B9D; font-weight: 600; }
}

.tab-dot {
  width: 8rpx;
  height: 8rpx;
  border-radius: 4rpx;
  background: #FF6B9D;
  position: absolute;
  bottom: 12rpx;
}
/* FAB Button */
.fab-slot {
  margin-top: -48rpx;
}
.fab-btn {
  width: 96rpx;
  height: 96rpx;
  border-radius: 48rpx;
  background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 24rpx rgba(255, 107, 157, 0.35);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  &.active {
    transform: scale(0.92);
    box-shadow: 0 4rpx 16rpx rgba(255, 107, 157, 0.25);
  }
}
.fab-plus {
  font-size: 48rpx;
  color: #fff;
  font-weight: 300;
  line-height: 1;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  &.rotated { transform: rotate(45deg); }
}

/* Popup Mask */
.fab-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  z-index: 998;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 240rpx;
  animation: fadeIn 0.2s ease;
}
.fab-actions {
  display: flex;
  gap: 56rpx;
  animation: slideUp 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.fab-action {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
}
.fab-action-icon {
  width: 100rpx;
  height: 100rpx;
  border-radius: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.08);
  &.expense-bg { background: linear-gradient(135deg, #fff0f3, #fff); }
  &.milestone-bg { background: linear-gradient(135deg, #fff7ed, #fff); }
}
.fab-svg { width: 40rpx; height: 40rpx; }
.fab-action-label {
  font-size: 26rpx;
  color: #fff;
  font-weight: 600;
  text-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.15);
}

@keyframes fadeIn {
  from { opacity: 0; } to { opacity: 1; }
}
@keyframes slideUp {
  from { opacity: 0; transform: translateY(40rpx) scale(0.8); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
</style>
