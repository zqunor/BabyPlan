<template>
  <!-- 浮动加号按钮 -->
  <view class="fab-container">
    <view class="fab-btn" :class="{ active: showPopup }" @click="togglePopup">
      <view class="fab-inner">
        <text class="fab-plus" :class="{ rotated: showPopup }">+</text>
      </view>
    </view>
  </view>

  <!-- 蒙层 + 快捷操作 -->
  <view v-if="showPopup" class="fab-mask" @click="closePopup">
    <view class="fab-actions" @click.stop>
      <view class="fab-action expense" @click="goExpense">
        <view class="fab-action-icon">
          <image src="/static/icons/wallet.svg" class="fab-svg" />
        </view>
        <text class="fab-action-label">记账</text>
      </view>
      <view class="fab-action milestone" @click="goMilestone">
        <view class="fab-action-icon">
          <image src="/static/icons/growth.svg" class="fab-svg" />
        </view>
        <text class="fab-action-label">成长</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'

const showPopup = ref(false)

const togglePopup = () => {
  showPopup.value = !showPopup.value
}
const closePopup = () => {
  showPopup.value = false
}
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
/* 浮动按钮容器 */
.fab-container {
  position: fixed;
  bottom: 10rpx;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  pointer-events: none;
}
.fab-btn {
  width: 120rpx;
  height: 120rpx;
  border-radius: 60rpx;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.04);
  pointer-events: auto;
}
.fab-inner {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50rpx;
  background: linear-gradient(135deg, #FFB8CF 0%, #FFA5C0 50%, #FF8DAF 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 12rpx rgba(255, 107, 157, 0.25);
  transition: transform 0.2s ease;
}
.fab-btn.active .fab-inner {
  transform: scale(0.92);
  box-shadow: 0 4rpx 12rpx rgba(255, 107, 157, 0.2);
}
.fab-plus {
  font-size: 52rpx;
  color: #fff;
  font-weight: 300;
  line-height: 1;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.fab-plus.rotated {
  transform: rotate(45deg);
}

/* 蒙层 */
.fab-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  z-index: 999;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 160rpx;
  animation: fadeIn 0.2s ease;
}

/* 快捷操作 */
.fab-actions {
  display: flex;
  gap: 48rpx;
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
}
.fab-action.expense .fab-action-icon {
  background: linear-gradient(135deg, #fff0f3, #fff);
}
.fab-action.milestone .fab-action-icon {
  background: linear-gradient(135deg, #fff7ed, #fff);
}
.fab-svg {
  width: 40rpx;
  height: 40rpx;
}
.fab-action-label {
  font-size: 26rpx;
  color: #fff;
  font-weight: 600;
  text-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.15);
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes slideUp {
  from { opacity: 0; transform: translateY(40rpx) scale(0.8); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
</style>
