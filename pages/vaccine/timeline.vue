<template>
  <view class="timeline-page">
    <!-- 顶部头图区域 -->
    <view class="header">
      <view class="header-bg">
        <view class="header-content">
          <text class="header-title">宝宝疫苗接种时间表</text>
          <text class="header-subtitle">0-9岁全程疫苗接种指南</text>
        </view>
        <!-- 装饰元素 -->
        <view class="header-deco header-deco-1"></view>
        <view class="header-deco header-deco-2"></view>
        <view class="header-deco header-deco-3"></view>
      </view>
    </view>

    <!-- 图例说明 -->
    <view class="legend-bar">
      <view class="legend-item">
        <view class="legend-dot legend-dot-free"></view>
        <text class="legend-text">免费（国家免疫规划）</text>
      </view>
      <view class="legend-item">
        <view class="legend-dot legend-dot-paid"></view>
        <text class="legend-text">自费（非免疫规划）</text>
      </view>
    </view>

    <!-- 时间轴内容 -->
    <view class="timeline-container">
      <view
        v-for="(period, pIndex) in scheduleData"
        :key="pIndex"
        class="timeline-row"
      >
        <!-- 左侧免费疫苗卡片 -->
        <view class="timeline-col timeline-col-left">
          <view
            v-if="period.freeItems.length > 0"
            class="vaccine-card vaccine-card-free"
          >
            <view class="card-triangle card-triangle-right" :style="{ backgroundColor: colorMap[pIndex % colorMap.length] }"></view>
            <view
              v-for="(item, idx) in period.freeItems"
              :key="idx"
              class="vaccine-row"
            >
              <view class="vaccine-info">
                <text class="vaccine-name">{{ item.name }}</text>
                <text class="vaccine-dose">第{{ item.dose }}剂</text>
              </view>
              <view class="vaccine-tag vaccine-tag-free">免费</view>
            </view>
          </view>
        </view>

        <!-- 中间时间轴 -->
        <view class="timeline-center">
          <!-- 连接线（非最后一个） -->
          <view v-if="pIndex < scheduleData.length - 1" class="timeline-line"></view>
          <!-- 渐变圆点 -->
          <view class="timeline-dot" :style="{ background: colorMap[pIndex % colorMap.length] }"></view>
          <!-- 年龄标签 -->
          <view class="age-badge" :style="{ color: colorMap[pIndex % colorMap.length] }">
            <text class="age-text">{{ period.ageLabel }}</text>
          </view>
        </view>

        <!-- 右侧自费疫苗卡片 -->
        <view class="timeline-col timeline-col-right">
          <view
            v-if="period.paidItems.length > 0"
            class="vaccine-card vaccine-card-paid"
          >
            <view class="card-triangle card-triangle-left" :style="{ backgroundColor: colorMap[pIndex % colorMap.length] }"></view>
            <view
              v-for="(item, idx) in period.paidItems"
              :key="idx"
              class="vaccine-row"
            >
              <view class="vaccine-info">
                <text class="vaccine-name">{{ item.name }}</text>
                <text class="vaccine-dose">第{{ item.dose }}剂</text>
              </view>
              <view class="vaccine-tag vaccine-tag-paid">自费</view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部说明 -->
    <view class="footer">
      <view class="footer-card">
        <image src="/static/icons/lightbulb.svg" class="footer-icon-svg" />
        <view class="footer-content">
          <text class="footer-title">温馨提示</text>
          <text class="footer-desc">以上时间表仅供参考，具体接种时间请咨询当地社区卫生服务中心。部分疫苗的接种时间可能因地区政策不同而有所差异。</text>
        </view>
      </view>
      <view class="footer-source">
        <text class="footer-source-text">数据来源：国家免疫规划疫苗接种时间表</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { VACCINE_SCHEDULE, VACCINE_LIST } from '@/utils/vaccines.js'

// 颜色映射表 - 从美柚 CSS 中提取的 birthday 配色
const colorMap = [
  '#ffae5c', '#ff7f7a', '#29d7e6', '#ffadd2', '#85c4ff',
  '#acbeff', '#82ddc4', '#ff9898', '#ffc26c', '#97dc68',
  '#ff9dbf', '#8adfe1', '#ffaba9', '#dfde56', '#78d1cf',
  '#ecb5d7', '#85d7f6', '#ffa498', '#ffae5c', '#ff7f7a',
  '#29d7e6'
]

// 构建疫苗信息查找表
const vaccineMap = computed(() => {
  const map = {}
  VACCINE_LIST.forEach(v => {
    map[v.name] = v
  })
  return map
})

// 处理时间表数据，分为免费和自费
const scheduleData = computed(() => {
  return VACCINE_SCHEDULE.map(period => {
    const freeItems = period.items.filter(item => !item.paid)
    const paidItems = period.items.filter(item => item.paid)
    return {
      age: period.age,
      ageLabel: period.ageLabel,
      note: period.note,
      freeItems,
      paidItems
    }
  })
})
</script>

<style lang="scss" scoped>
.timeline-page {
  min-height: 100vh;
  background-color: #f5f7fa;
  padding-bottom: 60rpx;
}

/* ============ 顶部头图 ============ */
.header {
  position: relative;
  overflow: hidden;
}

.header-bg {
  position: relative;
  background: linear-gradient(145deg, #00cc99 0%, #29d7e6 50%, #85c4ff 100%);
  padding: 80rpx 40rpx 100rpx;
  border-radius: 0 0 60rpx 60rpx;
}

.header-content {
  position: relative;
  z-index: 2;
  text-align: center;
}

.header-title {
  display: block;
  font-size: 44rpx;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: 4rpx;
  margin-bottom: 16rpx;
  text-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
}

.header-subtitle {
  display: block;
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.85);
  letter-spacing: 2rpx;
}

.header-deco {
  position: absolute;
  border-radius: 50%;
  opacity: 0.15;
  background: #ffffff;
}

.header-deco-1 {
  width: 200rpx;
  height: 200rpx;
  top: -40rpx;
  right: -40rpx;
}

.header-deco-2 {
  width: 120rpx;
  height: 120rpx;
  bottom: 20rpx;
  left: -30rpx;
}

.header-deco-3 {
  width: 80rpx;
  height: 80rpx;
  top: 40rpx;
  left: 100rpx;
}

/* ============ 图例说明 ============ */
.legend-bar {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 48rpx;
  padding: 30rpx 0;
  margin: -40rpx 32rpx 0;
  background: #ffffff;
  border-radius: 20rpx;
  position: relative;
  z-index: 3;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.06);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.legend-dot {
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
}

.legend-dot-free {
  background: linear-gradient(135deg, #00cc99, #33d6ad);
}

.legend-dot-paid {
  background: linear-gradient(135deg, #70cfff, #85c4ff);
}

.legend-text {
  font-size: 24rpx;
  color: #666666;
}

/* ============ 时间轴容器 ============ */
.timeline-container {
  padding: 40rpx 20rpx 20rpx;
}

.timeline-row {
  display: flex;
  align-items: flex-start;
  min-height: 120rpx;
  margin-bottom: 8rpx;
}

/* ============ 左右两列 ============ */
.timeline-col {
  flex: 1;
  min-height: 1rpx;
}

.timeline-col-left {
  display: flex;
  justify-content: flex-end;
  padding-right: 16rpx;
}

.timeline-col-right {
  display: flex;
  justify-content: flex-start;
  padding-left: 16rpx;
}

/* ============ 中间时间轴 ============ */
.timeline-center {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 120rpx;
  flex-shrink: 0;
  padding-top: 10rpx;
}

.timeline-line {
  position: absolute;
  top: 30rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 3rpx;
  height: calc(100% + 8rpx);
  background: linear-gradient(180deg, #b8e6d8 0%, #d4eef8 100%);
  z-index: 0;
}

.timeline-dot {
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
  position: relative;
  z-index: 2;
  box-shadow: 0 0 0 6rpx rgba(0, 204, 153, 0.15);
}

.age-badge {
  margin-top: 8rpx;
  position: relative;
  z-index: 2;
}

.age-text {
  font-size: 22rpx;
  font-weight: 600;
  white-space: nowrap;
}

/* ============ 疫苗卡片 ============ */
.vaccine-card {
  position: relative;
  border-radius: 16rpx;
  padding: 16rpx 20rpx;
  max-width: 100%;
  min-width: 200rpx;
}

.vaccine-card-free {
  background: linear-gradient(135deg, rgba(229, 250, 245, 0.95), rgba(220, 245, 238, 0.9));
  border: 1rpx solid rgba(0, 204, 153, 0.15);
}

.vaccine-card-paid {
  background: linear-gradient(135deg, rgba(237, 249, 255, 0.95), rgba(230, 245, 255, 0.9));
  border: 1rpx solid rgba(112, 207, 255, 0.15);
}

/* 三角指针 */
.card-triangle {
  position: absolute;
  width: 16rpx;
  height: 16rpx;
  border-radius: 3rpx;
  top: 24rpx;
  transform: rotate(45deg);
  opacity: 0.3;
}

.card-triangle-right {
  right: -8rpx;
}

.card-triangle-left {
  left: -8rpx;
}

/* ============ 疫苗行 ============ */
.vaccine-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8rpx 0;
  gap: 12rpx;
}

.vaccine-row + .vaccine-row {
  border-top: 1rpx solid rgba(0, 0, 0, 0.04);
}

.vaccine-info {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}

.vaccine-name {
  font-size: 24rpx;
  color: #323232;
  font-weight: 500;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.vaccine-dose {
  font-size: 20rpx;
  color: #999999;
  margin-top: 2rpx;
}

/* ============ 疫苗标签 ============ */
.vaccine-tag {
  flex-shrink: 0;
  font-size: 20rpx;
  padding: 2rpx 14rpx;
  border-radius: 20rpx;
  text-align: center;
  line-height: 1.6;
}

.vaccine-tag-free {
  color: #00cc99;
  border: 1rpx solid #33d6ad;
  background: rgba(0, 204, 153, 0.06);
}

.vaccine-tag-paid {
  color: #70cfff;
  border: 1rpx solid #70cfff;
  background: rgba(112, 207, 255, 0.06);
}

/* ============ 底部说明 ============ */
.footer {
  padding: 20rpx 32rpx 40rpx;
}

.footer-card {
  display: flex;
  gap: 20rpx;
  background: #ffffff;
  border-radius: 20rpx;
  padding: 28rpx 24rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.04);
}

.footer-icon-svg {
  width: 40rpx;
  height: 40rpx;
  flex-shrink: 0;
}

.footer-content {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.footer-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #323232;
}

.footer-desc {
  font-size: 24rpx;
  color: #999999;
  line-height: 1.6;
}

.footer-source {
  text-align: center;
  margin-top: 24rpx;
}

.footer-source-text {
  font-size: 22rpx;
  color: #cccccc;
}
</style>
