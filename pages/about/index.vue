<template>
  <view class="page">
    <!-- Logo 区域 -->
    <view class="logo-section">
      <view class="logo-circle">
        <image src="/static/logo.png" class="logo-img" />
      </view>
      <text class="app-name">宝贝计划</text>
      <text class="app-version">v{{ appVersion }}</text>
      <text class="app-slogan">记录每一个珍贵时刻</text>
    </view>

    <!-- 功能特色 -->
    <view class="card">
      <view class="card-title-row">
        <text class="card-icon">✨</text>
        <text class="card-title">功能特色</text>
      </view>
      <view class="feature-grid">
        <view class="feature-cell" v-for="f in features" :key="f.label">
          <text class="feature-emoji">{{ f.icon }}</text>
          <text class="feature-label">{{ f.label }}</text>
        </view>
      </view>
    </view>

    <!-- 应用信息 -->
    <view class="card">
      <view class="card-title-row">
        <text class="card-icon">📋</text>
        <text class="card-title">应用信息</text>
      </view>
      <view class="info-item" v-for="info in appInfoList" :key="info.label">
        <text class="info-label">{{ info.label }}</text>
        <text class="info-value">{{ info.value }}</text>
      </view>
    </view>

    <!-- 更新日志 -->
    <view class="card">
      <view class="card-title-row">
        <text class="card-icon">📝</text>
        <text class="card-title">更新日志</text>
      </view>
      <view class="changelog" v-for="log in changelog" :key="log.version">
        <view class="log-header">
          <text class="log-version">{{ log.version }}</text>
          <text class="log-date">{{ log.date }}</text>
        </view>
        <view class="log-items">
          <text class="log-item" v-for="(item, i) in log.items" :key="i">• {{ item }}</text>
        </view>
      </view>
    </view>

    <!-- 反馈与支持 -->
    <view class="card">
      <view class="card-title-row">
        <text class="card-icon">💬</text>
        <text class="card-title">反馈与支持</text>
      </view>
      <view class="feedback-row" @click="copyEmail">
        <view class="feedback-left">
          <text class="feedback-label">邮件反馈</text>
          <text class="feedback-value">{{ feedbackEmail }}</text>
        </view>
        <text class="feedback-action">复制</text>
      </view>
      <view class="feedback-row" @click="goGithub">
        <view class="feedback-left">
          <text class="feedback-label">GitHub</text>
          <text class="feedback-value">提交 Issue 或 PR</text>
        </view>
        <text class="feedback-action">前往</text>
      </view>
    </view>

    <!-- 开源协议 -->
    <view class="card">
      <view class="card-title-row">
        <text class="card-icon">⚖️</text>
        <text class="card-title">开源协议</text>
      </view>
      <view class="license-block">
        <text class="license-name">MIT License</text>
        <text class="license-desc">本项目采用 MIT 开源协议，你可以自由使用、修改和分发。</text>
      </view>
    </view>

    <!-- 技术栈 -->
    <view class="card">
      <view class="card-title-row">
        <text class="card-icon">🛠️</text>
        <text class="card-title">技术栈</text>
      </view>
      <view class="tech-tags">
        <view class="tech-tag" v-for="t in techStack" :key="t">
          <text>{{ t }}</text>
        </view>
      </view>
    </view>

    <!-- 底部 -->
    <view class="footer">
      <text class="footer-text">Made with ❤️ for every family</text>
      <text class="footer-copyright">© {{ currentYear }} 宝贝计划</text>
    </view>
  </view>
</template>

<script setup>
/* global __APP_VERSION__ */
const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0'
const currentYear = new Date().getFullYear()
const feedbackEmail = 'babyplan@example.com'

const features = [
  { icon: '💰', label: '支出记账' },
  { icon: '📊', label: '统计分析' },
  { icon: '🌱', label: '成长记录' },
  { icon: '💉', label: '疫苗管理' },
  { icon: '🐷', label: '小金库' },
  { icon: '🤖', label: '智能记账' },
  { icon: '👶', label: '多宝宝' },
  { icon: '☁️', label: '云同步' },
]

const appInfoList = [
  { label: '应用名称', value: '宝贝计划 BabyPlan' },
  { label: '当前版本', value: `v${appVersion}` },
  { label: '数据存储', value: '本地 + uniCloud' },
  { label: '适配平台', value: 'H5 / 微信小程序 / App' },
]

const changelog = [
  {
    version: 'v1.0.0',
    date: '2025-02-24',
    items: [
      '首个正式版本发布',
      '支持支出记账、分类统计',
      '成长记录与里程碑管理',
      '疫苗接种时间表与记录',
      '小金库与人情往来管理',
      '智能记账（粘贴通知解析）',
    ]
  }
]

const techStack = [
  'uni-app 3.0', 'Vue 3', 'Pinia',
  'SCSS', 'uniCloud', 'Vite',
]

const copyEmail = () => {
  uni.setClipboardData({
    data: feedbackEmail,
    success: () => uni.showToast({ title: '邮箱已复制', icon: 'success' })
  })
}

const goGithub = () => {
  // #ifdef H5
  window.open('https://github.com/', '_blank')
  // #endif
  // #ifndef H5
  uni.setClipboardData({
    data: 'https://github.com/',
    success: () => uni.showToast({ title: '链接已复制', icon: 'success' })
  })
  // #endif
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: linear-gradient(180deg, #fdf2f8 0%, #fbe8f0 40%, #f8f8f8 100%);
  padding: 20rpx 28rpx 60rpx;
}

/* Logo */
.logo-section {
  display: flex; flex-direction: column; align-items: center;
  padding: 60rpx 0 40rpx;
}
.logo-circle {
  width: 160rpx; height: 160rpx; border-radius: 80rpx;
  background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%);
  display: flex; align-items: center; justify-content: center;
  margin-bottom: 24rpx;
  box-shadow: 0 12rpx 36rpx rgba(244, 114, 182, 0.3);
}
.logo-img { width: 90rpx; height: 90rpx; border-radius: 18rpx; }
.app-name { font-size: 40rpx; font-weight: 800; color: #1f2937; margin-bottom: 8rpx; }
.app-version { font-size: 24rpx; color: #9ca3af; font-weight: 600; }
.app-slogan { font-size: 26rpx; color: #6b7280; margin-top: 12rpx; }

/* Card */
.card {
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(16px);
  border-radius: 28rpx; padding: 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 2rpx 16rpx rgba(0, 0, 0, 0.03);
  border: 1rpx solid rgba(255, 255, 255, 0.6);
}
.card-title-row {
  display: flex; align-items: center; gap: 12rpx;
  margin-bottom: 24rpx;
}
.card-icon { font-size: 32rpx; }
.card-title { font-size: 30rpx; font-weight: 800; color: #1f2937; }

/* Features Grid */
.feature-grid {
  display: flex; flex-wrap: wrap; gap: 16rpx;
}
.feature-cell {
  width: calc(25% - 12rpx); display: flex; flex-direction: column;
  align-items: center; gap: 8rpx; padding: 20rpx 0;
  background: rgba(255, 107, 157, 0.04); border-radius: 16rpx;
}
.feature-emoji { font-size: 40rpx; }
.feature-label { font-size: 22rpx; color: #4b5563; font-weight: 600; }

/* Info Items */
.info-item {
  display: flex; justify-content: space-between; align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid rgba(0, 0, 0, 0.03);
  &:last-child { border-bottom: none; }
}
.info-label { font-size: 26rpx; color: #6b7280; }
.info-value { font-size: 26rpx; color: #1f2937; font-weight: 600; }

/* Changelog */
.changelog {
  padding: 20rpx 0;
  border-bottom: 1rpx solid rgba(0, 0, 0, 0.03);
  &:last-child { border-bottom: none; }
}
.log-header {
  display: flex; align-items: center; gap: 16rpx; margin-bottom: 12rpx;
}
.log-version {
  font-size: 26rpx; font-weight: 800; color: #ec7699;
  background: rgba(236, 118, 153, 0.08);
  padding: 4rpx 16rpx; border-radius: 12rpx;
}
.log-date { font-size: 22rpx; color: #9ca3af; }
.log-items { padding-left: 8rpx; }
.log-item {
  display: block; font-size: 24rpx; color: #4b5563;
  line-height: 44rpx;
}

/* Feedback */
.feedback-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 24rpx 0;
  border-bottom: 1rpx solid rgba(0, 0, 0, 0.03);
  &:last-child { border-bottom: none; }
  &:active { opacity: 0.7; }
}
.feedback-left { display: flex; flex-direction: column; gap: 4rpx; }
.feedback-label { font-size: 26rpx; color: #1f2937; font-weight: 600; }
.feedback-value { font-size: 22rpx; color: #9ca3af; }
.feedback-action {
  font-size: 24rpx; color: #ec7699; font-weight: 700;
  padding: 8rpx 24rpx; background: rgba(236, 118, 153, 0.06);
  border-radius: 20rpx;
}

/* License */
.license-block { padding: 4rpx 0; }
.license-name { font-size: 28rpx; font-weight: 800; color: #1f2937; display: block; margin-bottom: 8rpx; }
.license-desc { font-size: 24rpx; color: #6b7280; line-height: 1.6; }

/* Tech Stack */
.tech-tags { display: flex; flex-wrap: wrap; gap: 12rpx; }
.tech-tag {
  padding: 8rpx 24rpx; background: rgba(59, 130, 246, 0.06);
  border-radius: 20rpx; border: 1rpx solid rgba(59, 130, 246, 0.1);
  text { font-size: 22rpx; color: #3b82f6; font-weight: 600; }
}

/* Footer */
.footer {
  text-align: center; padding: 48rpx 0 24rpx;
  display: flex; flex-direction: column; gap: 8rpx;
}
.footer-text { font-size: 24rpx; color: #d1d5db; }
.footer-copyright { font-size: 22rpx; color: #e5e7eb; }
</style>
