<template>
  <view class="container">
    <view class="baby-selector" @click="selectBaby">
      <view v-if="currentBaby" class="baby-avatar-wrap">
        <image v-if="currentBaby.avatar" :src="currentBaby.avatar" class="baby-avatar" />
        <view v-else class="baby-avatar-placeholder">
          <text>{{ currentBaby.gender === 0 ? '👧' : '👦' }}</text>
        </view>
      </view>
      <view class="baby-info">
        <text class="baby-name">{{ currentBaby?.name || '添加宝宝' }}</text>
        <text v-if="currentBaby" class="baby-age">{{ babyAge }}</text>
      </view>
      <text class="icon-arrow">›</text>
    </view>

    <view class="stats-cards">
      <view class="stat-card" @click="goExpenseList">
        <text class="stat-label">本月支出</text>
        <text class="stat-value">¥{{ formatAmount(expenseStore.monthTotal) }}</text>
      </view>
      <view class="stat-card" @click="goPiggyBank">
        <text class="stat-label">小金库</text>
        <text class="stat-value">¥{{ formatAmount(piggyBankStore.balance) }}</text>
      </view>
    </view>

    <view class="quick-actions">
      <view class="action-btn primary" @click="addExpense">
        <text class="action-icon">💰</text>
        <text class="action-text">记一笔</text>
      </view>
      <view class="action-btn" @click="smartExpense">
        <text class="action-icon">📋</text>
        <text class="action-text">智能记账</text>
      </view>
      <view class="action-btn" @click="addMilestone">
        <text class="action-icon">📝</text>
        <text class="action-text">成长记录</text>
      </view>
    </view>

    <view class="recent-section">
      <view class="section-header">
        <text class="section-title">最近记录</text>
        <text class="section-more" @click="viewAll">查看全部</text>
      </view>
      <view class="record-list">
        <view v-if="recentRecords.length === 0" class="empty">
          <text>暂无记录</text>
        </view>
        <view v-for="item in recentRecords" :key="item.id" class="record-item">
          <view class="record-icon">{{ item.icon }}</view>
          <view class="record-info">
            <text class="record-title">{{ item.title }}</text>
            <text class="record-time">{{ item.time }}</text>
          </view>
          <text class="record-amount" :class="{ income: item.type === 'income' }">
            {{ item.type === 'income' ? '+' : '-' }}¥{{ formatAmount(item.amount) }}
          </text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useBabyStore } from '@/stores/baby'
import { useExpenseStore } from '@/stores/expense'
import { usePiggyBankStore } from '@/stores/piggyBank'
import { useMilestoneStore } from '@/stores/milestone'
import { calculateAge, formatAmount, EXPENSE_CATEGORIES } from '@/utils/constants'

const babyStore = useBabyStore()
const expenseStore = useExpenseStore()
const piggyBankStore = usePiggyBankStore()
const milestoneStore = useMilestoneStore()

const currentBaby = computed(() => babyStore.currentBaby)
const babyAge = computed(() => currentBaby.value ? calculateAge(currentBaby.value.birthday) : '')

const recentRecords = computed(() => {
  const expenses = expenseStore.currentBabyExpenses.slice(0, 5).map(e => {
    const cat = EXPENSE_CATEGORIES.find(c => c.id === e.category)
    return { id: e._id, icon: cat?.icon || '📦', title: cat?.name || e.category, time: e.date, amount: e.amount, type: 'expense' }
  })
  const piggy = piggyBankStore.currentBabyRecords.slice(0, 5).map(r => ({
    id: r._id, icon: r.type === 'income' ? '💰' : '💸', title: r.title, time: r.date, amount: r.amount, type: r.type
  }))
  return [...expenses, ...piggy].sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 10)
})

onShow(() => {
  expenseStore.loadExpenses()
  piggyBankStore.loadRecords()
  milestoneStore.loadMilestones()
})

const selectBaby = () => { uni.switchTab({ url: '/pages/baby/index' }) }
const addExpense = () => { uni.navigateTo({ url: '/pages/expense/index' }) }
const smartExpense = () => { uni.navigateTo({ url: '/pages/expense/smart' }) }
const addMilestone = () => { uni.navigateTo({ url: '/pages/milestone/add' }) }
const goExpenseList = () => { uni.navigateTo({ url: '/pages/expense/list' }) }
const goPiggyBank = () => { uni.navigateTo({ url: '/pages/piggybank/index' }) }
const viewAll = () => { uni.switchTab({ url: '/pages/statistics/index' }) }
</script>

<style lang="scss" scoped>
.container { min-height: 100vh; background: #F8F8F8; padding: 20rpx; }
.baby-selector { display: flex; align-items: center; background: #FFF; border-radius: 16rpx; padding: 24rpx; margin-bottom: 20rpx; }
.baby-avatar { width: 80rpx; height: 80rpx; border-radius: 40rpx; margin-right: 20rpx; }
.baby-avatar-placeholder { width: 80rpx; height: 80rpx; border-radius: 40rpx; margin-right: 20rpx; background: #FFE8F0; display: flex; align-items: center; justify-content: center; font-size: 40rpx; }
.baby-info { flex: 1; display: flex; flex-direction: column; }
.baby-name { font-size: 32rpx; font-weight: bold; color: #333; }
.baby-age { font-size: 24rpx; color: #999; margin-top: 8rpx; }
.icon-arrow { font-size: 48rpx; color: #CCC; }
.stats-cards { display: flex; gap: 20rpx; margin-bottom: 20rpx; }
.stat-card { flex: 1; background: #FFF; border-radius: 16rpx; padding: 24rpx; display: flex; flex-direction: column; }
.stat-label { font-size: 24rpx; color: #999; margin-bottom: 12rpx; }
.stat-value { font-size: 36rpx; font-weight: bold; color: #FF6B9D; }
.quick-actions { display: flex; gap: 20rpx; margin-bottom: 20rpx; }
.action-btn { flex: 1; background: #FFF; border-radius: 16rpx; padding: 32rpx; display: flex; flex-direction: column; align-items: center; &.primary { background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%); .action-text { color: #FFF; } } }
.action-icon { font-size: 48rpx; margin-bottom: 12rpx; }
.action-text { font-size: 28rpx; color: #333; }
.recent-section { background: #FFF; border-radius: 16rpx; padding: 24rpx; }
.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20rpx; }
.section-title { font-size: 32rpx; font-weight: bold; color: #333; }
.section-more { font-size: 24rpx; color: #999; }
.empty { text-align: center; padding: 40rpx; color: #999; font-size: 28rpx; }
.record-list { display: flex; flex-direction: column; gap: 20rpx; }
.record-item { display: flex; align-items: center; padding: 16rpx 0; }
.record-icon { width: 64rpx; height: 64rpx; background: #F5F5F5; border-radius: 12rpx; display: flex; align-items: center; justify-content: center; font-size: 32rpx; margin-right: 20rpx; }
.record-info { flex: 1; display: flex; flex-direction: column; }
.record-title { font-size: 28rpx; color: #333; margin-bottom: 8rpx; }
.record-time { font-size: 24rpx; color: #999; }
.record-amount { font-size: 32rpx; font-weight: bold; color: #333; &.income { color: #52C41A; } }
</style>
