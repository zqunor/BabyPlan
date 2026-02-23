<template>
  <view class="container">
    <view class="period-tabs">
      <view v-for="p in periods" :key="p.id" class="period-tab" :class="{ active: period === p.id }" @click="switchPeriod(p.id)">
        <text>{{ p.name }}</text>
      </view>
    </view>
    <view class="period-nav">
      <view class="nav-btn" @click="changeOffset(-1)"><text>‹</text></view>
      <text class="nav-label">{{ dateRange.label }}</text>
      <view class="nav-btn" @click="changeOffset(1)"><text>›</text></view>
    </view>
    <view class="total-bar">
      <text class="total-label">合计支出</text>
      <text class="total-amount">¥{{ formatAmount(totalAmount) }}</text>
    </view>
    <view class="list-section">
      <view v-if="filteredExpenses.length === 0" class="empty"><text>暂无支出记录</text></view>
      <view v-for="item in filteredExpenses" :key="item._id" class="expense-item">
        <view class="expense-icon">{{ getCategoryIcon(item.category) }}</view>
        <view class="expense-info">
          <text class="expense-title">{{ getCategoryName(item.category) }}</text>
          <text class="expense-date">{{ item.date }}</text>
          <text v-if="item.remark" class="expense-remark">{{ item.remark }}</text>
          <view v-if="getLinkedMilestone(item)" class="linked-tag">🔗 {{ getLinkedMilestone(item).title }}</view>
        </view>
        <text class="expense-amount">-¥{{ formatAmount(item.amount) }}</text>
        <view class="item-actions">
          <view class="action-btn" @click="editExpense(item._id)"><text>编辑</text></view>
          <view class="action-btn delete" @click="confirmDelete(item)"><text>删除</text></view>
        </view>
      </view>
    </view>
  </view>
</template>
<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useExpenseStore } from '@/stores/expense'
import { useMilestoneStore } from '@/stores/milestone'
import { EXPENSE_CATEGORIES, formatAmount, getDateRange } from '@/utils/constants'

const expenseStore = useExpenseStore()
const milestoneStore = useMilestoneStore()

const periods = [
  { id: 'day', name: '日' },
  { id: 'week', name: '周' },
  { id: 'month', name: '月' },
  { id: 'year', name: '年' }
]
const period = ref('month')
const offset = ref(0)

const dateRange = computed(() => getDateRange(period.value, offset.value))

const filteredExpenses = computed(() => {
  const { start, end } = dateRange.value
  return expenseStore.currentBabyExpenses
    .filter(e => e.date >= start && e.date <= end)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
})

const totalAmount = computed(() => filteredExpenses.value.reduce((s, e) => s + e.amount, 0))

const getCategoryIcon = (id) => EXPENSE_CATEGORIES.find(c => c.id === id)?.icon || '📦'
const getCategoryName = (id) => EXPENSE_CATEGORIES.find(c => c.id === id)?.name || id

const getLinkedMilestone = (item) => {
  if (!item.linked_milestone_id) return null
  return milestoneStore.milestones.find(m => m._id === item.linked_milestone_id)
}

const switchPeriod = (p) => { period.value = p; offset.value = 0 }
const changeOffset = (dir) => { offset.value += dir }

const editExpense = (id) => {
  uni.navigateTo({ url: `/pages/expense/index?id=${id}` })
}

const confirmDelete = (item) => {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除这笔支出记录吗？`,
    confirmColor: '#FF4D4F',
    success: async (res) => {
      if (res.confirm) {
        uni.showLoading({ title: '删除中...' })
        try {
          await expenseStore.deleteExpense(item._id)
          uni.showToast({ title: '已删除', icon: 'success' })
        } catch (e) {
          uni.showToast({ title: '删除失败', icon: 'none' })
        } finally {
          uni.hideLoading()
        }
      }
    }
  })
}

onShow(() => { expenseStore.loadExpenses() })
</script>

<style lang="scss" scoped>
.container { min-height: 100vh; background: #F8F8F8; padding: 20rpx; }
.period-tabs { display: flex; background: #FFF; border-radius: 12rpx; padding: 8rpx; margin-bottom: 20rpx; }
.period-tab { flex: 1; text-align: center; padding: 16rpx 0; font-size: 28rpx; color: #666; border-radius: 8rpx; &.active { background: #FF6B9D; color: #FFF; } }
.period-nav { display: flex; align-items: center; justify-content: center; margin-bottom: 20rpx; gap: 24rpx; }
.nav-btn { width: 56rpx; height: 56rpx; background: #FFF; border-radius: 28rpx; display: flex; align-items: center; justify-content: center; font-size: 36rpx; color: #666; }
.nav-label { font-size: 28rpx; color: #333; }
.total-bar { background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%); border-radius: 12rpx; padding: 24rpx; margin-bottom: 20rpx; display: flex; justify-content: space-between; align-items: center; }
.total-label { font-size: 28rpx; color: rgba(255,255,255,0.8); }
.total-amount { font-size: 40rpx; font-weight: bold; color: #FFF; }
.list-section { background: #FFF; border-radius: 16rpx; padding: 24rpx; }
.empty { text-align: center; padding: 60rpx; color: #999; font-size: 28rpx; }
.expense-item { display: flex; align-items: center; padding: 20rpx 0; border-bottom: 1rpx solid #F0F0F0; &:last-child { border-bottom: none; } }
.expense-icon { width: 64rpx; height: 64rpx; background: #F5F5F5; border-radius: 12rpx; display: flex; align-items: center; justify-content: center; font-size: 32rpx; margin-right: 20rpx; flex-shrink: 0; }
.expense-info { flex: 1; display: flex; flex-direction: column; }
.expense-title { font-size: 28rpx; color: #333; margin-bottom: 4rpx; }
.expense-date { font-size: 24rpx; color: #999; }
.expense-remark { font-size: 22rpx; color: #999; margin-top: 4rpx; }
.linked-tag { font-size: 22rpx; color: #FF6B9D; margin-top: 4rpx; }
.expense-amount { font-size: 32rpx; font-weight: bold; color: #333; flex-shrink: 0; }
.item-actions { display: flex; gap: 12rpx; margin-left: 16rpx; flex-shrink: 0; }
.action-btn { padding: 8rpx 16rpx; border-radius: 8rpx; background: #F8F8F8; font-size: 22rpx; color: #666; &.delete { color: #FF4D4F; } }
</style>