<template>
  <view class="container">
    <view class="logo-section">
      <view class="logo-circle">
        <text class="logo-emoji">👶</text>
      </view>
      <text class="app-name">宝贝计划</text>
      <text class="app-version">v1.0.0</text>
    </view>

    <view class="section">
      <view class="info-item">
        <text class="info-label">应用描述</text>
        <text class="info-value">母婴记账与成长记录</text>
      </view>
      <view class="info-item">
        <text class="info-label">功能特色</text>
      </view>
      <view class="feature-list">
        <text class="feature-item">- 支出记账与分类统计</text>
        <text class="feature-item">- 宝宝成长记录与里程碑</text>
        <text class="feature-item">- 小金库与人情往来管理</text>
        <text class="feature-item">- 多维度统计分析</text>
        <text class="feature-item">- 智能记账（粘贴通知解析）</text>
        <text class="feature-item">- 多宝宝管理</text>
      </view>
    </view>

    <view class="section">
      <view class="info-item">
        <text class="info-label">技术栈</text>
        <text class="info-value">uni-app + Vue 3 + Pinia</text>
      </view>
      <view class="info-item">
        <text class="info-label">数据存储</text>
        <text class="info-value">本地存储 / uniCloud</text>
      </view>
    </view>

    <view class="footer">
      <text class="footer-text">Made with love for every family</text>
    </view>
  </view>
</template>

<script setup>
// about page
</script>

<style lang="scss" scoped>
.container { min-height: 100vh; background: #F8F8F8; padding: 20rpx; }
.logo-section { display: flex; flex-direction: column; align-items: center; padding: 60rpx 0 40rpx; }
.logo-circle { width: 140rpx; height: 140rpx; border-radius: 70rpx; background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%); display: flex; align-items: center; justify-content: center; margin-bottom: 20rpx; }
.logo-emoji { font-size: 64rpx; }
.app-name { font-size: 36rpx; font-weight: bold; color: #333; margin-bottom: 8rpx; }
.app-version { font-size: 24rpx; color: #999; }
.section { background: #FFF; border-radius: 16rpx; padding: 24rpx; margin-bottom: 20rpx; }
.info-item { display: flex; justify-content: space-between; padding: 20rpx 0; border-bottom: 1rpx solid #F0F0F0; &:last-child { border-bottom: none; } }
.info-label { font-size: 28rpx; color: #666; }
.info-value { font-size: 28rpx; color: #333; }
.feature-list { padding: 0 12rpx 12rpx; }
.feature-item { display: block; font-size: 26rpx; color: #666; line-height: 48rpx; }
.footer { text-align: center; padding: 40rpx 0; }
.footer-text { font-size: 24rpx; color: #CCC; }
</style>
