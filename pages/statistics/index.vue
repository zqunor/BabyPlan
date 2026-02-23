<template>
  <view class="container">
    <view class="period-tabs">
      <view v-for="p in periods" :key="p.id" class="period-tab" :class="{ active: period === p.id }" @click="switchPeriod(p.id)">
        <text>{{ p.name }}</text>
      </view>
    </view>
    <view class="period-nav">
      <view v-if="period !== 'age'" class="nav-btn" @click="changeOffset(-1)"><text>‹</text></view>
      <text class="nav-label">{{ navLabel }}</text>
      <view v-if="period !== 'age'" class="nav-btn" @click="changeOffset(1)"><text>›</text></view>
    </view>

    <view class="summary-card">
      <text class="summary-title">支出合计</text>
      <text class="summary-amount">¥{{ formatAmount(periodTotal) }}</text>
      <view v-if="compareText" class="summary-compare">
        <text>较上期 {{ compareText }}</text>
      </view>
    </view>

    <view class="chart-section">
      <text class="section-title">支出分类</text>
      <view v-if="categoryStats.length" class="bar-chart">
        <view v-for="item in categoryStats" :key="item.id" class="bar-item">
          <view class="bar-label">
            <text class="bar-icon">{{ item.icon }}</text>
            <text class="bar-name">{{ item.name }}</text>
          </view>
          <view class="bar-track">
            <view class="bar-fill" :style="{ width: item.percent + '%', background: item.color }"></view>
          </view>
          <view class="bar-info">
            <text class="bar-amount">¥{{ formatAmount(item.amount) }}</text>
            <text class="bar-percent">{{ item.percent }}%</text>
          </view>
        </view>
      </view>
      <view v-else class="chart-placeholder"><text>暂无数据</text></view>
    </view>

    <view class="chart-section">
      <view class="trend-header">
        <text class="section-title">{{ trendTitle }}</text>
      </view>
      <scroll-view v-if="trendEntries.length" class="column-chart" scroll-x :scroll-left="scrollLeft">
        <view class="column-area">
          <view v-for="item in trendEntries" :key="item.label" class="column-item">
            <text class="column-val">{{ item.value > 0 ? '¥' + formatAmount(item.value) : '' }}</text>
            <view class="column-bar" :style="{ height: item.heightPercent + '%' }"></view>
            <text class="column-label">{{ item.label }}</text>
          </view>
        </view>
      </scroll-view>
      <view v-else class="chart-placeholder"><text>暂无数据</text></view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useExpenseStore } from '@/stores/expense'
import { useBabyStore } from '@/stores/baby'
import { EXPENSE_CATEGORIES, formatAmount, getDateRange, formatDate } from '@/utils/constants'

const expenseStore = useExpenseStore()
const babyStore = useBabyStore()

const periods = [
  { id: 'day', name: '日' },
  { id: 'week', name: '周' },
  { id: 'month', name: '月' },
  { id: 'year', name: '年' },
  { id: 'age', name: '月龄' }
]
const period = ref('month')
const offset = ref(0)
const dateRange = computed(() => period.value === 'age' ? null : getDateRange(period.value, offset.value))

const navLabel = computed(() => {
  if (period.value === 'age') {
    const baby = babyStore.currentBaby
    return baby ? `${baby.name} 月龄统计` : '月龄统计'
  }
  return dateRange.value?.label || ''
})

const periodTotal = computed(() => {
  if (period.value === 'age') {
    return expenseStore.currentBabyExpenses.reduce((s, e) => s + e.amount, 0)
  }
  const { start, end } = dateRange.value
  return expenseStore.currentBabyExpenses
    .filter(e => e.date >= start && e.date <= end)
    .reduce((s, e) => s + e.amount, 0)
})

const compareText = computed(() => {
  if (period.value === 'age') return ''
  const prevRange = getDateRange(period.value, offset.value - 1)
  const prevTotal = expenseStore.currentBabyExpenses
    .filter(e => e.date >= prevRange.start && e.date <= prevRange.end)
    .reduce((s, e) => s + e.amount, 0)
  if (prevTotal === 0) return '持平'
  const diff = ((periodTotal.value - prevTotal) / prevTotal * 100).toFixed(0)
  return diff > 0 ? `增加${diff}%` : `减少${Math.abs(diff)}%`
})

const categoryStats = computed(() => {
  let filtered
  if (period.value === 'age') {
    filtered = expenseStore.currentBabyExpenses
  } else {
    const { start, end } = dateRange.value
    filtered = expenseStore.currentBabyExpenses.filter(e => e.date >= start && e.date <= end)
  }
  const map = {}
  filtered.forEach(e => { map[e.category] = (map[e.category] || 0) + e.amount })
  const total = Object.values(map).reduce((s, v) => s + v, 0)
  return EXPENSE_CATEGORIES.map(cat => ({
    ...cat,
    amount: map[cat.id] || 0,
    percent: total > 0 ? Math.round(((map[cat.id] || 0) / total) * 100) : 0
  })).filter(c => c.amount > 0).sort((a, b) => b.amount - a.amount)
})

const trendTitle = computed(() => {
  const map = { day: '日趋势', week: '周趋势', month: '月趋势', year: '年趋势', age: '月龄趋势' }
  return map[period.value] || '趋势'
})

const trendEntries = computed(() => {
  const expenses = expenseStore.currentBabyExpenses
  if (!expenses.length) return []
  const buckets = {}
  if (period.value === 'age') {
    const baby = babyStore.currentBaby
    if (!baby?.birthday) return []
    const birth = new Date(baby.birthday)
    const now = new Date()
    const totalMonths = (now.getFullYear() - birth.getFullYear()) * 12 + now.getMonth() - birth.getMonth()
    const maxMonth = Math.min(totalMonths, 36)
    const arr = []
    for (let m = 0; m <= maxMonth; m++) {
      const mStart = new Date(birth.getFullYear(), birth.getMonth() + m, birth.getDate())
      const mEnd = new Date(birth.getFullYear(), birth.getMonth() + m + 1, birth.getDate() - 1)
      const start = formatDate(mStart)
      const end = formatDate(mEnd)
      const total = expenses.filter(e => e.date >= start && e.date <= end).reduce((s, e) => s + e.amount, 0)
      arr.push({ label: m + '月龄', value: total })
    }
    const max = Math.max(...arr.map(b => b.value), 1)
    return arr.map(b => ({ ...b, heightPercent: Math.round((b.value / max) * 100) }))
  } else if (period.value === 'day') {
    for (let i = 29; i >= 0; i--) {
      const r = getDateRange('day', offset.value - i)
      buckets[r.start] = { label: r.start.substring(5), value: 0 }
    }
    expenses.forEach(e => { if (buckets[e.date]) buckets[e.date].value += e.amount })
  } else if (period.value === 'week') {
    for (let i = 11; i >= 0; i--) {
      const r = getDateRange('week', offset.value - i)
      const key = r.start
      buckets[key] = { label: r.start.substring(5), value: 0 }
      expenses.forEach(e => { if (e.date >= r.start && e.date <= r.end) buckets[key].value += e.amount })
    }
  } else if (period.value === 'month') {
    for (let i = 11; i >= 0; i--) {
      const r = getDateRange('month', offset.value - i)
      const key = r.start.substring(0, 7)
      buckets[key] = { label: r.start.substring(5, 7) + '月', value: 0 }
      expenses.forEach(e => { if (e.date >= r.start && e.date <= r.end) buckets[key].value += e.amount })
    }
  } else if (period.value === 'year') {
    for (let i = 4; i >= 0; i--) {
      const r = getDateRange('year', offset.value - i)
      const key = r.start.substring(0, 4)
      buckets[key] = { label: key, value: 0 }
      expenses.forEach(e => { if (e.date >= r.start && e.date <= r.end) buckets[key].value += e.amount })
    }
  }
  const entries = Object.values(buckets)
  const max = Math.max(...entries.map(e => e.value), 1)
  return entries.map(e => ({ ...e, heightPercent: Math.round((e.value / max) * 100) }))
})

const switchPeriod = (p) => { period.value = p; offset.value = 0 }
const changeOffset = (dir) => { offset.value += dir }

const scrollLeft = ref(0)

// 趋势图数据变化时自动滚动到最右侧（当前时间）
watch(trendEntries, (entries) => {
  if (entries.length > 0) {
    nextTick(() => {
      // 先重置再设置，确保 scroll-view 响应变化
      scrollLeft.value = 0
      nextTick(() => {
        scrollLeft.value = entries.length * 60
      })
    })
  }
}, { immediate: true })

onShow(() => { expenseStore.loadExpenses() })
</script>

<style lang="scss" scoped>
.container { min-height: 100vh; background: #F8F8F8; padding: 20rpx; }
.period-tabs { display: flex; background: #FFF; border-radius: 12rpx; padding: 8rpx; margin-bottom: 20rpx; }
.period-tab { flex: 1; text-align: center; padding: 16rpx 0; font-size: 28rpx; color: #666; border-radius: 8rpx; &.active { background: #FF6B9D; color: #FFF; } }
.period-nav { display: flex; align-items: center; justify-content: center; margin-bottom: 20rpx; gap: 24rpx; }
.nav-btn { width: 56rpx; height: 56rpx; background: #FFF; border-radius: 28rpx; display: flex; align-items: center; justify-content: center; font-size: 36rpx; color: #666; }
.nav-label { font-size: 28rpx; color: #333; }
.summary-card { background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%); border-radius: 16rpx; padding: 40rpx; margin-bottom: 20rpx; display: flex; flex-direction: column; align-items: center; }
.summary-title { font-size: 28rpx; color: rgba(255,255,255,0.8); margin-bottom: 12rpx; }
.summary-amount { font-size: 64rpx; font-weight: bold; color: #FFF; margin-bottom: 12rpx; }
.summary-compare { font-size: 24rpx; color: rgba(255,255,255,0.8); }
.chart-section { background: #FFF; border-radius: 16rpx; padding: 24rpx; margin-bottom: 20rpx; }
.section-title { font-size: 32rpx; font-weight: bold; color: #333; margin-bottom: 20rpx; display: block; }
.trend-header { display: flex; justify-content: space-between; align-items: center; }
.chart-placeholder { height: 200rpx; background: #F8F8F8; border-radius: 12rpx; display: flex; align-items: center; justify-content: center; color: #999; }
.bar-chart { display: flex; flex-direction: column; gap: 20rpx; }
.bar-item { display: flex; flex-direction: column; gap: 8rpx; }
.bar-label { display: flex; align-items: center; gap: 8rpx; }
.bar-icon { font-size: 28rpx; }
.bar-name { font-size: 26rpx; color: #333; }
.bar-track { height: 24rpx; background: #F0F0F0; border-radius: 12rpx; overflow: hidden; }
.bar-fill { height: 100%; border-radius: 12rpx; transition: width 0.3s; min-width: 4rpx; }
.bar-info { display: flex; justify-content: space-between; }
.bar-amount { font-size: 24rpx; color: #333; font-weight: bold; }
.bar-percent { font-size: 24rpx; color: #999; }
.column-chart { padding: 20rpx 0; overflow-x: auto; }
.column-area { display: flex; align-items: flex-end; height: 300rpx; padding-bottom: 40rpx; min-width: 100%; gap: 4rpx; }
.column-item { display: flex; flex-direction: column; align-items: center; flex: 1; min-width: 60rpx; height: 100%; justify-content: flex-end; }
.column-val { font-size: 16rpx; color: #999; margin-bottom: 8rpx; white-space: nowrap; }
.column-bar { width: 36rpx; background: linear-gradient(180deg, #FF6B9D 0%, #FFA5C0 100%); border-radius: 8rpx 8rpx 0 0; min-height: 4rpx; transition: height 0.3s; &.age-bar { background: linear-gradient(180deg, #1890FF 0%, #69C0FF 100%); } }
.column-label { font-size: 16rpx; color: #999; margin-top: 8rpx; white-space: nowrap; }
</style>