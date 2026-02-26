<template>
  <view class="page">
    <!-- 宝宝列表 -->
    <view v-if="babies.length > 0" class="baby-list">
      <view
        v-for="baby in babies"
        :key="baby._id"
        class="baby-card"
        :class="{ selected: baby._id === currentBabyId }"
        @click="selectBaby(baby._id)"
      >
        <view class="baby-left">
          <view class="avatar-wrap">
            <image v-if="baby.avatar" :src="baby.avatar" class="baby-avatar" />
            <view
              v-else
              class="avatar-placeholder"
              :class="{ girl: baby.gender === 0 }"
            >
              <image
                :src="
                  baby.gender === 0
                    ? '/static/icons/baby-girl.svg'
                    : '/static/icons/baby-boy.svg'
                "
                class="avatar-icon"
              />
            </view>
            <view v-if="baby._id === currentBabyId" class="check-badge">
              <image src="/static/icons/check-circle.svg" class="check-svg" />
            </view>
          </view>
          <view class="baby-info">
            <view class="baby-name-row">
              <text class="baby-name">{{ baby.name }}</text>
              <text v-if="baby.isDemo" class="demo-badge">示例</text>
            </view>
            <text class="baby-age">{{ calculateAge(baby.birthday) }}</text>
          </view>
        </view>
        <view v-if="!baby.isDemo" class="edit-btn" @click.stop="editBaby(baby._id)">
          <image src="/static/icons/edit.svg" class="edit-icon" />
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view v-if="babies.length === 0" class="empty-state">
      <image src="/static/icons/baby.svg" class="empty-icon" />
      <text class="empty-title">还没有添加宝宝</text>
      <text class="empty-desc">添加宝宝后即可开始记录成长点滴</text>
      <view class="empty-cta" @click="addBaby">
        <image src="/static/icons/plus.svg" class="cta-icon" />
        <text>添加第一个宝宝</text>
      </view>
    </view>

    <!-- 添加宝宝 -->
    <view class="add-btn" @click="addBaby">
      <image src="/static/icons/plus.svg" class="add-icon" />
      <text>添加宝宝</text>
    </view>

    <!-- 菜单 -->
    <view class="menu-card">
      <view class="menu-item" @click="goToSettings">
        <view class="menu-icon-wrap">
          <image src="/static/icons/gear.svg" class="menu-icon" />
        </view>
        <text class="menu-text">设置</text>
        <image src="/static/icons/arrow-right.svg" class="menu-arrow" />
      </view>
      <view class="menu-divider"></view>
      <view class="menu-item" @click="goToAbout">
        <view class="menu-icon-wrap">
          <image src="/static/icons/info.svg" class="menu-icon" />
        </view>
        <text class="menu-text">关于</text>
        <image src="/static/icons/arrow-right.svg" class="menu-arrow" />
      </view>
      <view class="menu-divider"></view>
      <!-- #ifdef MP-WEIXIN -->
      <view class="menu-item contact-wrap">
        <view class="menu-icon-wrap contact">
          <image src="/static/icons/headset.svg" class="menu-icon" />
        </view>
        <text class="menu-text">联系作者</text>
        <image src="/static/icons/arrow-right.svg" class="menu-arrow" />
        <button class="contact-btn" open-type="contact"></button>
      </view>
      <view class="menu-divider"></view>
      <!-- #endif -->
      <view class="menu-item logout" @click="handleLogout">
        <view class="menu-icon-wrap danger">
          <image src="/static/icons/logout.svg" class="menu-icon" />
        </view>
        <text class="menu-text danger">退出登录</text>
        <image src="/static/icons/arrow-right.svg" class="menu-arrow" />
      </view>
    </view>
  </view>
  <CustomTabBar :current="3" />
</template>

<script setup>
import { computed } from "vue";
import { useBabyStore } from "@/stores/baby";
import { useUserStore } from "@/stores/user";
import { calculateAge, isDemoBaby } from "@/utils/constants";

const babyStore = useBabyStore();
const userStore = useUserStore();

const babies = computed(() => babyStore.babies);
const currentBabyId = computed(() => babyStore.currentBabyId);

const selectBaby = (id) => {
  babyStore.setCurrentBaby(id);
  uni.showToast({ title: "已切换", icon: "success" });
  setTimeout(() => uni.switchTab({ url: "/pages/index/index" }), 500);
};
const addBaby = () => {
  uni.navigateTo({ url: "/pages/baby/add" });
};
const editBaby = (id) => {
  uni.navigateTo({ url: `/pages/baby/add?id=${id}` });
};
const goToSettings = () => {
  uni.navigateTo({ url: "/pages/settings/index" });
};
const goToAbout = () => {
  uni.navigateTo({ url: "/pages/about/index" });
};
const handleLogout = () => {
  uni.showModal({
    title: "提示",
    content: "确定退出登录吗？",
    success: (res) => {
      if (res.confirm) userStore.logout();
    },
  });
};
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: linear-gradient(180deg, #fdf2f8 0%, #fbe8f0 40%, #fde8ef 100%);
  padding: 20rpx 28rpx;
  padding-bottom: 140rpx;
}
.baby-list {
  margin-bottom: 20rpx;
}
.baby-card {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  border-radius: 24rpx;
  padding: 24rpx 28rpx;
  margin-bottom: 16rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 4rpx 20rpx rgba(244, 114, 182, 0.06);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
  transition: all 200ms;
  &.selected {
    border-color: rgba(244, 114, 182, 0.3);
    box-shadow: 0 4rpx 20rpx rgba(244, 114, 182, 0.12);
  }
}
.baby-left {
  display: flex;
  align-items: center;
}
.avatar-wrap {
  position: relative;
  margin-right: 20rpx;
}
.baby-avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 40rpx;
}
.avatar-placeholder {
  width: 80rpx;
  height: 80rpx;
  border-radius: 40rpx;
  background: linear-gradient(135deg, #dbeafe, #bfdbfe);
  display: flex;
  align-items: center;
  justify-content: center;
  &.girl {
    background: linear-gradient(135deg, #fbcfe8, #fce7f3);
  }
}
.avatar-icon {
  width: 44rpx;
  height: 44rpx;
}
.check-badge {
  position: absolute;
  right: -4rpx;
  bottom: -4rpx;
  width: 28rpx;
  height: 28rpx;
  border-radius: 14rpx;
  background: linear-gradient(135deg, #FF6B9D, #FFA5C0);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2rpx 8rpx rgba(244, 114, 182, 0.3);
}
.check-svg {
  width: 20rpx;
  height: 20rpx;
  filter: brightness(0) invert(1);
}
.baby-info {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}
.baby-name-row {
  display: flex;
  align-items: center;
  gap: 8rpx;
}
.baby-name {
  font-size: 32rpx;
  font-weight: 700;
  color: #1f2937;
}
.demo-badge {
  font-size: 20rpx;
  font-weight: 700;
  color: #FF6B9D;
  background: rgba(255, 107, 157, 0.1);
  padding: 2rpx 12rpx;
  border-radius: 8rpx;
}
.baby-age {
  font-size: 24rpx;
  color: #9ca3af;
}
.edit-btn {
  width: 52rpx;
  height: 52rpx;
  border-radius: 14rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(243, 244, 246, 0.8);
}
.edit-icon {
  width: 24rpx;
  height: 24rpx;
}

/* --- Add Button --- */
.add-btn {
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(8px);
  border-radius: 20rpx;
  padding: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  color: #FFA5C0;
  font-size: 28rpx;
  font-weight: 600;
  border: 2rpx dashed rgba(244, 114, 182, 0.3);
  margin-bottom: 28rpx;
}
.add-icon {
  width: 24rpx;
  height: 24rpx;
}

/* --- Menu Card --- */
.menu-card {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  border-radius: 24rpx;
  padding: 8rpx 28rpx;
  box-shadow: 0 4rpx 20rpx rgba(244, 114, 182, 0.06);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
}
.menu-item {
  display: flex;
  align-items: center;
  padding: 28rpx 0;
}
.menu-divider {
  height: 1rpx;
  background: rgba(244, 114, 182, 0.06);
}
.menu-icon-wrap {
  width: 44rpx;
  height: 44rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(244, 114, 182, 0.08);
  margin-right: 16rpx;
  &.danger {
    background: rgba(225, 29, 72, 0.08);
  }
  &.contact {
    background: rgba(59, 130, 246, 0.08);
  }
}
.contact-wrap {
  position: relative;
  overflow: hidden;
}
.contact-btn {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  margin: 0;
  padding: 0;
  border: none;
  background: none;
  &::after {
    display: none;
  }
}
.menu-icon {
  width: 24rpx;
  height: 24rpx;
}
.menu-text {
  flex: 1;
  font-size: 30rpx;
  color: #374151;
  font-weight: 500;
  &.danger {
    color: #E11D48;
  }
}
.menu-arrow {
  width: 24rpx;
  height: 24rpx;
  opacity: 0.3;
}

/* --- Empty State --- */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80rpx 40rpx;
}
.empty-icon { width: 120rpx; height: 120rpx; opacity: 0.5; margin-bottom: 24rpx; }
.empty-title { font-size: 32rpx; font-weight: 700; color: #6b7280; margin-bottom: 12rpx; }
.empty-desc { font-size: 26rpx; color: #9ca3af; margin-bottom: 40rpx; }
.empty-cta {
  display: flex;
  align-items: center;
  gap: 8rpx;
  background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%);
  color: #fff;
  font-size: 30rpx;
  font-weight: 700;
  padding: 24rpx 48rpx;
  border-radius: 40rpx;
  box-shadow: 0 8rpx 24rpx rgba(244, 114, 182, 0.25);
}
.cta-icon { width: 24rpx; height: 24rpx; filter: brightness(0) invert(1); }
</style>
