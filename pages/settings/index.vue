<template>
  <view class="container">
    <view class="section">
      <view class="section-title"><text>数据管理</text></view>
      <view class="menu-item" @click="exportData">
        <text class="menu-icon">📤</text>
        <text class="menu-text">导出数据</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="importData">
        <text class="menu-icon">📥</text>
        <text class="menu-text">导入数据</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="batchImport">
        <text class="menu-icon">📋</text>
        <text class="menu-text">批量导入(CSV)</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item danger" @click="clearData">
        <text class="menu-icon">🗑️</text>
        <text class="menu-text">清除所有数据</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <view class="section">
      <view class="section-title"><text>存储信息</text></view>
      <view class="info-item">
        <text class="info-label">存储模式</text>
        <text class="info-value">{{ storageMode }}</text>
      </view>
      <view class="info-item">
        <text class="info-label">宝宝数量</text>
        <text class="info-value">{{ babyCount }}</text>
      </view>
      <view class="info-item">
        <text class="info-label">支出记录</text>
        <text class="info-value">{{ expenseCount }} 条</text>
      </view>
      <view class="info-item">
        <text class="info-label">成长记录</text>
        <text class="info-value">{{ milestoneCount }} 条</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'

const storageMode = import.meta.env.VITE_USE_CLOUD === 'true' ? '云端' : '本地'
const babyCount = ref(0)
const expenseCount = ref(0)
const milestoneCount = ref(0)

const refreshCounts = () => {
  const babies = uni.getStorageSync('babies')
  const expenses = uni.getStorageSync('expenses')
  const milestones = uni.getStorageSync('milestones')
  babyCount.value = Array.isArray(babies) ? babies.length : 0
  expenseCount.value = Array.isArray(expenses) ? expenses.length : 0
  milestoneCount.value = Array.isArray(milestones) ? milestones.length : 0
}

onShow(() => { refreshCounts() })

const batchImport = () => {
  uni.navigateTo({ url: '/pages/import/index' })
}

const exportData = () => {
  const data = {
    babies: uni.getStorageSync('babies') || [],
    expenses: uni.getStorageSync('expenses') || [],
    milestones: uni.getStorageSync('milestones') || [],
    piggybank: uni.getStorageSync('piggybank_records') || [],
    exportTime: new Date().toISOString()
  }
  const json = JSON.stringify(data, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `babyplan_backup_${new Date().toISOString().slice(0,10)}.json`
  a.click()
  URL.revokeObjectURL(url)
  uni.showToast({ title: '导出成功', icon: 'success' })
}

const importData = () => {
  uni.showModal({
    title: '导入数据',
    content: '请选择之前导出的 JSON 备份文件。导入后将覆盖当前数据，建议先导出备份。',
    confirmText: '选择文件',
    cancelText: '取消',
    success: (res) => {
      if (!res.confirm) return
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = '.json'
      input.onchange = (e) => {
        const file = e.target.files?.[0]
        if (!file) return
        if (!file.name.endsWith('.json')) {
          uni.showToast({ title: '请选择 JSON 文件', icon: 'none' })
          return
        }
        uni.showLoading({ title: '导入中...' })
        const reader = new FileReader()
        reader.onload = (ev) => {
          try {
            const data = JSON.parse(ev.target.result)
            const summary = []
            if (data.babies?.length) {
              uni.setStorageSync('babies', data.babies)
              summary.push(`${data.babies.length} 个宝宝`)
            }
            if (data.expenses?.length) {
              uni.setStorageSync('expenses', data.expenses)
              summary.push(`${data.expenses.length} 条支出`)
            }
            if (data.milestones?.length) {
              uni.setStorageSync('milestones', data.milestones)
              summary.push(`${data.milestones.length} 条成长记录`)
            }
            if (data.piggybank?.length) {
              uni.setStorageSync('piggybank_records', data.piggybank)
              summary.push(`${data.piggybank.length} 条小金库`)
            }
            uni.hideLoading()
            if (summary.length === 0) {
              uni.showToast({ title: '文件中没有可导入的数据', icon: 'none' })
              return
            }
            uni.showModal({
              title: '导入成功',
              content: `已导入：${summary.join('、')}。点击确定重启应用。`,
              showCancel: false,
              success: () => { uni.reLaunch({ url: '/pages/index/index' }) }
            })
          } catch (err) {
            uni.hideLoading()
            uni.showToast({ title: '文件格式错误，请选择正确的备份文件', icon: 'none' })
          }
        }
        reader.readAsText(file)
      }
      input.click()
    }
  })
}

const clearData = () => {
  uni.showModal({
    title: '警告',
    content: '确定要清除所有数据吗？此操作不可恢复！',
    confirmColor: '#FF4D4F',
    success: (res) => {
      if (res.confirm) {
        uni.clearStorageSync()
        uni.showModal({
          title: '已清除',
          content: '所有数据已清除，应用将重启',
          showCancel: false,
          success: () => { uni.reLaunch({ url: '/pages/index/index' }) }
        })
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.container { min-height: 100vh; background: #F8F8F8; padding: 20rpx; }
.section { background: #FFF; border-radius: 16rpx; padding: 24rpx; margin-bottom: 20rpx; }
.section-title { font-size: 28rpx; color: #999; margin-bottom: 16rpx; }
.menu-item { display: flex; align-items: center; padding: 24rpx 0; border-bottom: 1rpx solid #F0F0F0; &:last-child { border-bottom: none; } &.danger .menu-text { color: #FF4D4F; } }
.menu-icon { font-size: 32rpx; margin-right: 16rpx; }
.menu-text { flex: 1; font-size: 28rpx; color: #333; }
.menu-arrow { font-size: 48rpx; color: #CCC; }
.info-item { display: flex; justify-content: space-between; padding: 20rpx 0; border-bottom: 1rpx solid #F0F0F0; &:last-child { border-bottom: none; } }
.info-label { font-size: 28rpx; color: #666; }
.info-value { font-size: 28rpx; color: #333; }
</style>
