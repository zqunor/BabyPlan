<template>
  <view class="container">
    <view class="type-tabs">
      <scroll-view scroll-x class="tabs-scroll">
        <view class="tabs-inner">
          <view v-for="t in typeFilters" :key="t.id" class="type-tab" :class="{ active: activeType === t.id }" @click="activeType = t.id">
            <text>{{ t.icon }} {{ t.name }}</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <view class="view-switch">
      <view class="switch-btn" :class="{ active: viewMode === 'time' }" @click="viewMode = 'time'">
        <text>按时间</text>
      </view>
      <view class="switch-btn" :class="{ active: viewMode === 'age' }" @click="viewMode = 'age'">
        <text>按月龄</text>
      </view>
    </view>

    <view v-if="viewMode === 'time'" class="timeline">
      <view v-if="displayList.length === 0" class="empty">
        <text>暂无成长记录，点击右下角添加</text>
      </view>
      <view v-for="item in displayList" :key="item._id" class="timeline-item">
        <view class="timeline-dot"></view>
        <view class="timeline-content">
          <view class="milestone-card">
            <view class="milestone-header">
              <text class="milestone-type">{{ getTypeName(item.type) }}</text>
              <text class="milestone-date">{{ item.date }}</text>
            </view>
            <view v-if="babyAge(item.date)" class="milestone-age">
              <text>{{ babyAge(item.date) }}</text>
            </view>
            <text class="milestone-title">{{ item.title }}</text>
            <text v-if="item.content" class="milestone-content">{{ item.content }}</text>
            <view v-if="item.height || item.weight" class="milestone-growth">
              <text v-if="item.height">身高: {{ item.height }}cm</text>
              <text v-if="item.weight"> 体重: {{ item.weight }}kg</text>
            </view>
            <view v-if="item.images && item.images.length" class="milestone-images">
              <image v-for="(img, idx) in item.images" :key="idx" :src="img" class="milestone-image" mode="aspectFill" @click="previewImage(item.images, idx)" />
            </view>
            <view v-if="linkedExpenseTotal(item)" class="linked-expense">
              <text>💰 关联支出: ¥{{ formatAmount(linkedExpenseTotal(item)) }}</text>
            </view>
            <view class="card-actions">
              <view class="action-btn" @click="editMilestone(item._id)"><text>编辑</text></view>
              <view class="action-btn delete" @click="confirmDelete(item)"><text>删除</text></view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view v-if="viewMode === 'age'" class="age-view">
      <view v-if="!babyStore.currentBaby?.birthday" class="empty">
        <text>请先设置宝宝生日</text>
      </view>
      <view v-else-if="ageGroupedList.length === 0" class="empty">
        <text>暂无成长记录，点击右下角添加</text>
      </view>
      <view v-for="group in ageGroupedList" :key="group.month" class="age-group">
        <view class="age-group-header">
          <text>── {{ group.label }} ({{ group.items.length }}条) ──</text>
        </view>
        <view v-for="item in group.items" :key="item._id" class="age-group-item">
          <view class="milestone-card">
            <view class="milestone-header">
              <text class="milestone-type">{{ getTypeName(item.type) }}</text>
              <text class="milestone-date">{{ item.date }}</text>
            </view>
            <view v-if="babyAge(item.date)" class="milestone-age">
              <text>{{ babyAge(item.date) }}</text>
            </view>
            <text class="milestone-title">{{ item.title }}</text>
            <text v-if="item.content" class="milestone-content">{{ item.content }}</text>
            <view v-if="item.height || item.weight" class="milestone-growth">
              <text v-if="item.height">身高: {{ item.height }}cm</text>
              <text v-if="item.weight"> 体重: {{ item.weight }}kg</text>
            </view>
            <view v-if="item.images && item.images.length" class="milestone-images">
              <image v-for="(img, idx) in item.images" :key="idx" :src="img" class="milestone-image" mode="aspectFill" @click="previewImage(item.images, idx)" />
            </view>
            <view v-if="linkedExpenseTotal(item)" class="linked-expense">
              <text>💰 关联支出: ¥{{ formatAmount(linkedExpenseTotal(item)) }}</text>
            </view>
            <view class="card-actions">
              <view class="action-btn" @click="editMilestone(item._id)"><text>编辑</text></view>
              <view class="action-btn delete" @click="confirmDelete(item)"><text>删除</text></view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="add-btn" @click="addMilestone"><text>+</text></view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useMilestoneStore } from '@/stores/milestone'
import { useExpenseStore } from '@/stores/expense'
import { useBabyStore } from '@/stores/baby'
import { MILESTONE_TYPES, calculateAgeAtDate, formatAmount } from '@/utils/constants'

const milestoneStore = useMilestoneStore()
const expenseStore = useExpenseStore()
const babyStore = useBabyStore()

const activeType = ref('all')
const viewMode = ref('time')
const typeFilters = [{ id: 'all', name: '全部', icon: '📋' }, ...MILESTONE_TYPES]

const displayList = computed(() => milestoneStore.filteredMilestones(activeType.value))

const ageGroupedList = computed(() => {
  const baby = babyStore.currentBaby
  if (!baby?.birthday) return []
  const birthday = new Date(baby.birthday)
  const list = displayList.value

  const grouped = {}
  list.forEach(item => {
    const d = new Date(item.date)
    const months = (d.getFullYear() - birthday.getFullYear()) * 12 + d.getMonth() - birthday.getMonth()
    const adjustedMonths = d.getDate() < birthday.getDate() ? months - 1 : months
    const monthAge = Math.max(0, adjustedMonths)
    if (!grouped[monthAge]) grouped[monthAge] = []
    grouped[monthAge].push(item)
  })

  return Object.keys(grouped)
    .map(Number)
    .sort((a, b) => a - b)
    .map(month => {
      let label
      if (month < 12) {
        label = `${month}-${month + 1}个月`
      } else {
        const y1 = Math.floor(month / 12)
        const m1 = month % 12
        const y2 = Math.floor((month + 1) / 12)
        const m2 = (month + 1) % 12
        if (m1 === 0) label = `${y1}岁0-${y2}岁${m2}个月`
        else if (m2 === 0) label = `${y1}岁${m1}-${y2}岁个月`
        else label = `${y1}岁${m1}-${y2}岁${m2}个月`
      }
      return {
        month,
        label,
        items: grouped[month].sort((a, b) => new Date(a.date) - new Date(b.date))
      }
    })
})

const getTypeName = (type) => {
  const t = MILESTONE_TYPES.find(i => i.id === type)
  return t ? `${t.icon} ${t.name}` : type
}

const babyAge = (date) => {
  const baby = babyStore.currentBaby
  if (!baby?.birthday) return ''
  return calculateAgeAtDate(baby.birthday, date)
}

const linkedExpenseTotal = (item) => {
  if (!item.linked_expense_ids?.length) return 0
  return item.linked_expense_ids.reduce((sum, eid) => {
    const e = expenseStore.expenses.find(ex => ex._id === eid)
    return sum + (e ? e.amount : 0)
  }, 0)
}

const previewImage = (urls, idx) => { uni.previewImage({ urls, current: idx }) }
const addMilestone = () => { uni.navigateTo({ url: '/pages/milestone/add' }) }

const editMilestone = (id) => {
  uni.navigateTo({ url: `/pages/milestone/add?id=${id}` })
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
          await milestoneStore.deleteMilestone(item._id)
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

onShow(() => { milestoneStore.loadMilestones() })
</script>

<style lang="scss" scoped>
.container { min-height: 100vh; background: #F8F8F8; padding: 20rpx; padding-bottom: 120rpx; }
.type-tabs { margin-bottom: 20rpx; }
.tabs-scroll { white-space: nowrap; }
.tabs-inner { display: inline-flex; gap: 12rpx; padding: 4rpx 0; }
.type-tab { display: inline-flex; padding: 12rpx 24rpx; background: #FFF; border-radius: 24rpx; font-size: 26rpx; color: #666; white-space: nowrap; &.active { background: #FF6B9D; color: #FFF; } }
.empty { text-align: center; padding: 80rpx 0; color: #999; font-size: 28rpx; }
.view-switch { display: flex; gap: 12rpx; margin-bottom: 20rpx; }
.switch-btn { padding: 10rpx 24rpx; background: #FFF; border-radius: 20rpx; font-size: 26rpx; color: #666; border: 2rpx solid #E0E0E0; &.active { background: #FF6B9D; color: #FFF; border-color: #FF6B9D; } }
.age-view { padding: 0 0 20rpx; }
.age-group { margin-bottom: 32rpx; }
.age-group-header { text-align: center; margin-bottom: 20rpx; }
.age-group-header text { font-size: 28rpx; color: #FF6B9D; font-weight: bold; }
.age-group-item { margin-bottom: 20rpx; }
.timeline { position: relative; padding-left: 40rpx; &::before { content: ''; position: absolute; left: 16rpx; top: 0; bottom: 0; width: 2rpx; background: #E0E0E0; } }
.timeline-item { position: relative; margin-bottom: 32rpx; }
.timeline-dot { position: absolute; left: -32rpx; top: 12rpx; width: 16rpx; height: 16rpx; border-radius: 50%; background: #FF6B9D; border: 4rpx solid #FFF; box-shadow: 0 0 0 2rpx #FF6B9D; }
.timeline-content { margin-left: 20rpx; }
.milestone-card { background: #FFF; border-radius: 16rpx; padding: 24rpx; }
.milestone-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12rpx; }
.milestone-type { font-size: 24rpx; color: #FF6B9D; background: #FFE8F0; padding: 4rpx 12rpx; border-radius: 8rpx; }
.milestone-date { font-size: 24rpx; color: #999; }
.milestone-age { margin-bottom: 8rpx; }
.milestone-age text { font-size: 22rpx; color: #1890FF; background: #E6F7FF; padding: 2rpx 12rpx; border-radius: 6rpx; }
.milestone-title { font-size: 32rpx; font-weight: bold; color: #333; margin-bottom: 12rpx; display: block; }
.milestone-content { font-size: 28rpx; color: #666; line-height: 1.6; display: block; margin-bottom: 12rpx; }
.milestone-growth { font-size: 26rpx; color: #1890FF; margin-bottom: 12rpx; }
.milestone-images { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12rpx; margin-top: 12rpx; }
.milestone-image { width: 100%; height: 200rpx; border-radius: 8rpx; }
.linked-expense { margin-top: 12rpx; padding-top: 12rpx; border-top: 1rpx solid #F0F0F0; font-size: 24rpx; color: #FF6B9D; }
.card-actions { display: flex; gap: 16rpx; margin-top: 16rpx; padding-top: 12rpx; border-top: 1rpx solid #F0F0F0; }
.action-btn { padding: 8rpx 20rpx; border-radius: 8rpx; background: #F8F8F8; font-size: 24rpx; color: #666; &.delete { color: #FF4D4F; } }
.add-btn { position: fixed; right: 40rpx; bottom: 120rpx; width: 100rpx; height: 100rpx; border-radius: 50%; background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%); display: flex; align-items: center; justify-content: center; color: #FFF; font-size: 64rpx; box-shadow: 0 8rpx 24rpx rgba(255,107,157,0.4); }
</style>