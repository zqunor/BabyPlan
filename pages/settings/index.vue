<template>
  <view class="container">
    <view class="section">
      <view class="section-title"><text>数据管理</text></view>
      <view class="menu-item" @click="exportData">
        <image src="/static/icons/export.svg" class="menu-svg" />
        <text class="menu-text">导出数据</text>
        <image src="/static/icons/arrow-right.svg" class="menu-arrow-icon" />
      </view>
      <view class="menu-item" @click="importData">
        <image src="/static/icons/import-icon.svg" class="menu-svg" />
        <text class="menu-text">导入数据</text>
        <image src="/static/icons/arrow-right.svg" class="menu-arrow-icon" />
      </view>
      <view class="menu-item" @click="batchImport">
        <image src="/static/icons/backup.svg" class="menu-svg" />
        <text class="menu-text">批量导入(CSV)</text>
        <image src="/static/icons/arrow-right.svg" class="menu-arrow-icon" />
      </view>
      <view class="menu-item danger" @click="clearData">
        <image src="/static/icons/trash.svg" class="menu-svg" />
        <text class="menu-text">清除所有数据</text>
        <image src="/static/icons/arrow-right.svg" class="menu-arrow-icon" />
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
      <view class="info-item">
        <text class="info-label">小金库记录</text>
        <text class="info-value">{{ piggybankCount }} 条</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useBabyStore } from '@/stores/baby'
import { useExpenseStore } from '@/stores/expense'
import { useMilestoneStore } from '@/stores/milestone'
import { usePiggyBankStore } from '@/stores/piggyBank'

const babyStore = useBabyStore()
const expenseStore = useExpenseStore()
const milestoneStore = useMilestoneStore()
const piggyBankStore = usePiggyBankStore()

const storageMode = import.meta.env.VITE_USE_CLOUD === 'true' ? '云端' : '本地'
const babyCount = ref(0)
const expenseCount = ref(0)
const milestoneCount = ref(0)
const piggybankCount = ref(0)

const refreshCounts = () => {
  const getBest = (dbKey, cacheKey) => {
    const db = uni.getStorageSync(dbKey) || []
    const cache = uni.getStorageSync(cacheKey) || []
    return db.length >= cache.length ? db : cache
  }
  babyCount.value = getBest('db_baby', 'babies').length
  expenseCount.value = getBest('db_expense', 'expenses').length
  milestoneCount.value = getBest('db_milestone', 'milestones').length
  piggybankCount.value = getBest('db_piggybank_record', 'piggyBankRecords').length
}

onShow(() => { refreshCounts() })

const batchImport = () => {
  uni.navigateTo({ url: '/pages/import/index' })
}

const exportData = () => {
  const getBest = (dbKey, cacheKey) => {
    const db = uni.getStorageSync(dbKey) || []
    const cache = uni.getStorageSync(cacheKey) || []
    return db.length >= cache.length ? db : cache
  }
  const data = {
    babies: getBest('db_baby', 'babies'),
    expenses: getBest('db_expense', 'expenses'),
    milestones: getBest('db_milestone', 'milestones'),
    piggybank: getBest('db_piggybank_record', 'piggyBankRecords'),
    currentBabyId: uni.getStorageSync('currentBabyId') || '',
    exportTime: new Date().toISOString()
  }
  const json = JSON.stringify(data, null, 2)
  // #ifdef H5
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `babyplan_backup_${new Date().toISOString().slice(0,10)}.json`
  a.click()
  URL.revokeObjectURL(url)
  uni.showToast({ title: '导出成功', icon: 'success' })
  // #endif
  // #ifndef H5
  uni.setClipboardData({
    data: json,
    success: () => {
      uni.showModal({
        title: '导出成功',
        content: '备份数据已复制到剪贴板，请粘贴保存到备忘录或其他应用中。',
        showCancel: false
      })
    }
  })
  // #endif
}

const doImport = (jsonStr) => {
  try {
    const data = JSON.parse(jsonStr)
    const summary = []
    if (data.babies?.length) {
      uni.setStorageSync('db_baby', data.babies)
      uni.setStorageSync('babies', data.babies)
      summary.push(`${data.babies.length} 个宝宝`)
    }
    if (data.expenses?.length) {
      uni.setStorageSync('db_expense', data.expenses)
      uni.setStorageSync('expenses', data.expenses)
      summary.push(`${data.expenses.length} 条支出`)
    }
    if (data.milestones?.length) {
      uni.setStorageSync('db_milestone', data.milestones)
      uni.setStorageSync('milestones', data.milestones)
      summary.push(`${data.milestones.length} 条成长记录`)
    }
    if (data.piggybank?.length) {
      uni.setStorageSync('db_piggybank_record', data.piggybank)
      uni.setStorageSync('piggyBankRecords', data.piggybank)
      summary.push(`${data.piggybank.length} 条小金库`)
    }
    if (data.currentBabyId) {
      uni.setStorageSync('currentBabyId', data.currentBabyId)
    } else if (data.babies?.length) {
      uni.setStorageSync('currentBabyId', data.babies[0]._id)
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

const importData = () => {
  uni.showModal({
    title: '导入数据',
    content: '导入后将覆盖当前数据，建议先导出备份。',
    confirmText: '选择文件',
    cancelText: '取消',
    success: (res) => {
      if (!res.confirm) return
      // #ifdef H5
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
        reader.onload = (ev) => { doImport(ev.target.result) }
        reader.readAsText(file)
      }
      input.click()
      // #endif
      // #ifndef H5
      uni.chooseMessageFile({
        count: 1,
        type: 'file',
        extension: ['.json'],
        success: (chooseRes) => {
          if (!chooseRes.tempFiles?.length) return
          uni.showLoading({ title: '导入中...' })
          const fs = uni.getFileSystemManager()
          fs.readFile({
            filePath: chooseRes.tempFiles[0].path,
            encoding: 'utf-8',
            success: (readRes) => { doImport(readRes.data) },
            fail: () => {
              uni.hideLoading()
              uni.showToast({ title: '读取文件失败', icon: 'none' })
            }
          })
        }
      })
      // #endif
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
        const businessKeys = [
          'db_baby', 'db_expense', 'db_milestone', 'db_piggybank_record',
          'babies', 'expenses', 'milestones', 'piggyBankRecords',
          'currentBabyId', 'migrated_daily_to_diaper'
        ]
        businessKeys.forEach(key => uni.removeStorageSync(key))
        // 清空 Pinia store 内存状态
        babyStore._realBabies = []
        babyStore.setCurrentBaby('__demo__')
        expenseStore.expenses = []
        milestoneStore.milestones = []
        piggyBankStore.records = []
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
.container { min-height: 100vh; background: linear-gradient(180deg, #fdf2f8 0%, #fbe8f0 40%, #fde8ef 100%); padding: 20rpx 28rpx; }
.section { background: rgba(255, 255, 255, 0.7); backdrop-filter: blur(10px); border-radius: 24rpx; padding: 28rpx; margin-bottom: 20rpx; box-shadow: 0 2rpx 12rpx rgba(244, 114, 182, 0.08); }
.section-title { font-size: 28rpx; color: #9ca3af; margin-bottom: 16rpx; }
.menu-item { display: flex; align-items: center; padding: 24rpx 0; border-bottom: 1rpx solid rgba(244, 114, 182, 0.06); &:last-child { border-bottom: none; } &.danger .menu-text { color: #E11D48; } }
.menu-svg { width: 36rpx; height: 36rpx; margin-right: 16rpx; }
.menu-text { flex: 1; font-size: 28rpx; color: #1f2937; }
.menu-arrow-icon { width: 28rpx; height: 28rpx; opacity: 0.4; }
.info-item { display: flex; justify-content: space-between; padding: 20rpx 0; border-bottom: 1rpx solid rgba(244, 114, 182, 0.06); &:last-child { border-bottom: none; } }
.info-label { font-size: 28rpx; color: #6b7280; }
.info-value { font-size: 28rpx; color: #1f2937; }
</style>
