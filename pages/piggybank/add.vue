<template>
  <view class="container">
    <view class="type-selector">
      <view class="type-btn" :class="{ active: type === 'income' }" @click="type = 'income'">
        <text>收入</text>
      </view>
      <view class="type-btn expense" :class="{ active: type === 'expense' }" @click="type = 'expense'">
        <text>支出</text>
      </view>
    </view>

    <view class="form-section">
      <view class="form-item">
        <text class="form-label">事件（可选）</text>
        <view class="event-grid">
          <view v-for="ev in events" :key="ev.id" class="event-item" :class="{ active: selectedEvent === ev.id }" @click="selectEvent(ev)">
            <text class="event-icon">{{ ev.icon }}</text>
            <text class="event-name">{{ ev.name }}</text>
          </view>
        </view>
      </view>

      <view class="form-item">
        <text class="form-label">金额</text>
        <input v-model="amount" type="digit" placeholder="0.00" class="form-input" />
      </view>

      <view class="form-item">
        <text class="form-label">来源</text>
        <view class="source-grid">
          <view
            v-for="s in sources"
            :key="s.id"
            class="source-item"
            :class="{ active: source === s.id }"
            @click="source = s.id"
          >
            <text class="source-icon">{{ s.icon }}</text>
            <text class="source-name">{{ s.name }}</text>
          </view>
        </view>
      </view>

      <view class="form-item">
        <text class="form-label">标题</text>
        <input v-model="title" placeholder="例如：奶奶给的压岁钱" class="form-input" />
      </view>

      <view class="form-item">
        <text class="form-label">备注</text>
        <input v-model="remark" placeholder="添加备注" class="form-input" />
      </view>

      <view class="form-item">
        <text class="form-label">日期</text>
        <picker mode="date" :value="date" @change="e => date = e.detail.value">
          <view class="form-input picker">{{ date }}</view>
        </picker>
      </view>
    </view>

    <view class="submit-btn" @click="submit">
      <text>{{ isEdit ? '更新' : '保存' }}</text>
    </view>

    <view v-if="isEdit" class="delete-btn" @click="deleteRecord">
      <text>删除记录</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { usePiggyBankStore } from '@/stores/piggyBank'
import { PIGGYBANK_SOURCES, PIGGYBANK_EVENTS } from '@/utils/constants'

const piggyBankStore = usePiggyBankStore()

const type = ref('income')
const amount = ref('')
const source = ref('lucky_money')
const title = ref('')
const remark = ref('')
const date = ref(new Date().toISOString().split('T')[0])
const sources = ref(PIGGYBANK_SOURCES)
const events = ref(PIGGYBANK_EVENTS)
const selectedEvent = ref('')
const editId = ref('')
const isEdit = computed(() => !!editId.value)

const selectEvent = (ev) => {
  if (selectedEvent.value === ev.id) {
    selectedEvent.value = ''
    return
  }
  selectedEvent.value = ev.id
  source.value = ev.defaultSource
  if (!title.value) title.value = ev.name
}

onLoad((options) => {
  if (options && options.id) {
    editId.value = options.id
    const item = piggyBankStore.records.find(r => r._id === options.id)
    if (item) {
      type.value = item.type || 'income'
      amount.value = String(item.amount)
      source.value = item.source || 'lucky_money'
      title.value = item.title || ''
      remark.value = item.remark || ''
      date.value = item.date || new Date().toISOString().split('T')[0]
      selectedEvent.value = item.event || ''
      uni.setNavigationBarTitle({ title: '编辑记录' })
    }
  } else if (options && options.type) {
    type.value = options.type
  }
})

const submit = async () => {
  if (!amount.value) {
    uni.showToast({ title: '请输入金额', icon: 'none' })
    return
  }
  uni.showLoading({ title: '保存中...' })
  try {
    const data = {
      type: type.value,
      amount: parseFloat(amount.value),
      source: source.value,
      title: title.value || sources.value.find(s => s.id === source.value)?.name || '',
      remark: remark.value,
      date: date.value,
      event: selectedEvent.value || undefined
    }
    if (isEdit.value) {
      await piggyBankStore.updateRecord(editId.value, data)
      uni.showToast({ title: '更新成功', icon: 'success' })
    } else {
      await piggyBankStore.addRecord(data)
      uni.showToast({ title: '保存成功', icon: 'success' })
    }
    setTimeout(() => uni.navigateBack(), 1500)
  } catch (e) {
    uni.showToast({ title: '保存失败', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

const deleteRecord = () => {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这条记录吗？',
    confirmColor: '#FF4D4F',
    success: async (res) => {
      if (res.confirm) {
        uni.showLoading({ title: '删除中...' })
        try {
          await piggyBankStore.deleteRecord(editId.value)
          uni.showToast({ title: '已删除', icon: 'success' })
          setTimeout(() => uni.navigateBack(), 1500)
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
.type-selector { display: flex; gap: 20rpx; margin-bottom: 20rpx; }
.type-btn { flex: 1; height: 80rpx; background: #FFF; border-radius: 12rpx; display: flex; align-items: center; justify-content: center; font-size: 28rpx; color: #333; &.active { background: #52C41A; color: #FFF; } &.expense.active { background: #FF6B9D; color: #FFF; } }
.form-section { background: #FFF; border-radius: 16rpx; padding: 24rpx; margin-bottom: 20rpx; }
.form-item { margin-bottom: 24rpx; }
.form-label { font-size: 28rpx; color: #333; margin-bottom: 12rpx; display: block; }
.form-input { height: 80rpx; background: #F8F8F8; border-radius: 12rpx; padding: 0 24rpx; font-size: 28rpx; &.picker { line-height: 80rpx; color: #333; } }
.source-grid { display: flex; flex-wrap: wrap; gap: 16rpx; }
.source-item { padding: 16rpx 24rpx; background: #F8F8F8; border-radius: 12rpx; display: flex; align-items: center; gap: 8rpx; &.active { background: #FFE8F0; } }
.source-icon { font-size: 32rpx; }
.source-name { font-size: 26rpx; color: #333; }
.event-grid { display: flex; flex-wrap: wrap; gap: 16rpx; }
.event-item { padding: 16rpx 24rpx; background: #F8F8F8; border-radius: 12rpx; display: flex; align-items: center; gap: 8rpx; &.active { background: #E6F7FF; border: 1rpx solid #1890FF; } }
.event-icon { font-size: 32rpx; }
.event-name { font-size: 26rpx; color: #333; }
.submit-btn { background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%); border-radius: 16rpx; padding: 32rpx; text-align: center; color: #FFF; font-size: 32rpx; font-weight: bold; }
.delete-btn { border-radius: 16rpx; padding: 32rpx; text-align: center; color: #FF4D4F; font-size: 28rpx; margin-top: 20rpx; background: #FFF; }
</style>
