<template>
  <view class="container">
    <view class="balance-card">
      <text class="balance-label">小金库余额</text>
      <text class="balance-amount">¥{{ formatAmount(piggyBankStore.balance) }}</text>
      <view class="balance-actions">
        <view class="action-btn" @click="goAdd('income')"><text>收入</text></view>
        <view class="action-btn" @click="goAdd('expense')"><text>支出</text></view>
      </view>
    </view>

    <view class="view-tabs">
      <view class="view-tab" :class="{ active: viewMode === 'timeline' }" @click="viewMode = 'timeline'"><text>时间线</text></view>
      <view class="view-tab" :class="{ active: viewMode === 'event' }" @click="viewMode = 'event'"><text>按事件</text></view>
    </view>

    <view v-if="viewMode === 'timeline'" class="record-list">
      <view v-if="piggyBankStore.currentBabyRecords.length === 0" class="empty"><text>暂无记录</text></view>
      <view v-for="item in piggyBankStore.currentBabyRecords" :key="item._id" class="record-item">
        <view class="record-left">
          <text class="record-title">{{ item.title }}</text>
          <text class="record-time">{{ item.date }}</text>
        </view>
        <text class="record-amount" :class="{ income: item.type === 'income' }">
          {{ item.type === 'income' ? '+' : '-' }}¥{{ formatAmount(item.amount) }}
        </text>
        <view class="item-actions">
          <view class="action-btn" @click="editRecord(item._id)"><text>编辑</text></view>
          <view class="action-btn delete" @click="confirmDelete(item)"><text>删除</text></view>
        </view>
      </view>
    </view>

    <view v-else class="event-view">
      <view v-if="eventGroups.length === 0" class="empty"><text>暂无事件记录</text></view>
      <view v-for="group in eventGroups" :key="group.event" class="event-group">
        <view class="event-header">
          <text class="event-name">{{ group.icon }} {{ group.name }}</text>
          <text class="event-total">¥{{ formatAmount(group.total) }}</text>
        </view>
        <view v-for="item in group.records" :key="item._id" class="record-item sub">
          <view class="record-left">
            <text class="record-title">{{ item.title }}</text>
            <text class="record-time">{{ item.date }}</text>
          </view>
          <text class="record-amount" :class="{ income: item.type === 'income' }">
            {{ item.type === 'income' ? '+' : '-' }}¥{{ formatAmount(item.amount) }}
          </text>
          <view class="item-actions">
            <view class="action-btn" @click="editRecord(item._id)"><text>编辑</text></view>
            <view class="action-btn delete" @click="confirmDelete(item)"><text>删除</text></view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { usePiggyBankStore } from '@/stores/piggyBank'
import { formatAmount, PIGGYBANK_EVENTS } from '@/utils/constants'

const piggyBankStore = usePiggyBankStore()
const viewMode = ref('timeline')

const eventGroups = computed(() => {
  const records = piggyBankStore.currentBabyRecords.filter(r => r.event)
  const map = {}
  records.forEach(r => {
    if (!map[r.event]) map[r.event] = []
    map[r.event].push(r)
  })
  return Object.entries(map).map(([eventId, recs]) => {
    const ev = PIGGYBANK_EVENTS.find(e => e.id === eventId)
    return {
      event: eventId,
      name: ev?.name || eventId,
      icon: ev?.icon || '📦',
      total: recs.reduce((s, r) => r.type === 'income' ? s + r.amount : s - r.amount, 0),
      records: recs.sort((a, b) => new Date(b.date) - new Date(a.date))
    }
  })
})

onShow(() => { piggyBankStore.loadRecords() })
const goAdd = (type) => { uni.navigateTo({ url: `/pages/piggybank/add?type=${type}` }) }

const editRecord = (id) => {
  uni.navigateTo({ url: `/pages/piggybank/add?id=${id}` })
}

const confirmDelete = (item) => {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除"${item.title}"吗？`,
    confirmColor: '#FF4D4F',
    success: async (res) => {
      if (res.confirm) {
        uni.showLoading({ title: '删除中...' })
        try {
          await piggyBankStore.deleteRecord(item._id)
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
</script>

<style lang="scss" scoped>
.container { min-height: 100vh; background: #F8F8F8; padding: 20rpx; }
.balance-card { background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%); border-radius: 16rpx; padding: 40rpx; margin-bottom: 20rpx; display: flex; flex-direction: column; align-items: center; }
.balance-label { font-size: 28rpx; color: rgba(255,255,255,0.8); margin-bottom: 12rpx; }
.balance-amount { font-size: 64rpx; font-weight: bold; color: #FFF; margin-bottom: 32rpx; }
.balance-actions { display: flex; gap: 20rpx; }
.action-btn { background: rgba(255,255,255,0.2); border-radius: 12rpx; padding: 16rpx 48rpx; color: #FFF; font-size: 28rpx; }
.view-tabs { display: flex; background: #FFF; border-radius: 12rpx; padding: 8rpx; margin-bottom: 20rpx; }
.view-tab { flex: 1; text-align: center; padding: 16rpx 0; font-size: 28rpx; color: #666; border-radius: 8rpx; &.active { background: #FF6B9D; color: #FFF; } }
.record-list { background: #FFF; border-radius: 16rpx; padding: 24rpx; }
.empty { text-align: center; padding: 40rpx; color: #999; font-size: 28rpx; }
.record-item { display: flex; justify-content: space-between; align-items: center; padding: 20rpx 0; border-bottom: 1rpx solid #F0F0F0; &:last-child { border-bottom: none; } &.sub { padding-left: 20rpx; } }
.record-left { display: flex; flex-direction: column; }
.record-title { font-size: 28rpx; color: #333; margin-bottom: 8rpx; }
.record-time { font-size: 24rpx; color: #999; }
.record-amount { font-size: 32rpx; font-weight: bold; color: #333; &.income { color: #52C41A; } }
.item-actions { display: flex; gap: 12rpx; margin-left: 16rpx; flex-shrink: 0; }
.action-btn { padding: 8rpx 16rpx; border-radius: 8rpx; background: #F8F8F8; font-size: 22rpx; color: #666; &.delete { color: #FF4D4F; } }
.event-view { display: flex; flex-direction: column; gap: 20rpx; }
.event-group { background: #FFF; border-radius: 16rpx; padding: 24rpx; }
.event-header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 16rpx; border-bottom: 2rpx solid #F0F0F0; margin-bottom: 8rpx; }
.event-name { font-size: 30rpx; font-weight: bold; color: #333; }
.event-total { font-size: 32rpx; font-weight: bold; color: #FF6B9D; }
</style>