<template>
  <view class="container">
    <view class="amount-input">
      <text class="currency">¥</text>
      <input type="digit" v-model="amount" placeholder="0.00" class="amount" focus />
    </view>

    <view class="category-section">
      <text class="section-title">选择分类</text>
      <view class="category-grid">
        <view
          v-for="cat in categories"
          :key="cat.id"
          class="category-item"
          :class="{ active: selectedCategory === cat.id }"
          @click="selectCategory(cat.id)"
        >
          <text class="category-icon">{{ cat.icon }}</text>
          <text class="category-name">{{ cat.name }}</text>
        </view>
      </view>
    </view>

    <view class="form-section">
      <view class="form-item">
        <text class="form-label">备注</text>
        <input v-model="remark" placeholder="添加备注" class="form-input" />
      </view>
      <view class="form-item">
        <text class="form-label">日期</text>
        <picker mode="date" :value="date" @change="onDateChange">
          <view class="form-input">{{ date }}</view>
        </picker>
      </view>
      <view class="form-item">
        <text class="form-label">关联成长记录</text>
        <view class="link-selector" @click="showMilestoneModal = true">
          <text v-if="linkedMilestone">{{ linkedMilestone.title }}</text>
          <text v-else class="link-placeholder">选择关联的成长记录（可选）</text>
        </view>
      </view>
    </view>

    <view v-if="showMilestoneModal" class="modal-mask" @click="showMilestoneModal = false">
      <view class="modal-content" @click.stop>
        <text class="modal-title">选择成长记录</text>
        <view class="modal-list">
          <view class="modal-item" @click="selectMilestone(null)">
            <text>不关联</text>
          </view>
          <view v-for="m in milestoneStore.currentBabyMilestones" :key="m._id" class="modal-item" :class="{ active: linkedMilestoneId === m._id }" @click="selectMilestone(m)">
            <text>{{ m.title }} ({{ m.date }})</text>
          </view>
        </view>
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
import { useExpenseStore } from '@/stores/expense'
import { useMilestoneStore } from '@/stores/milestone'
import { EXPENSE_CATEGORIES } from '@/utils/constants'

const expenseStore = useExpenseStore()
const milestoneStore = useMilestoneStore()

const amount = ref('')
const selectedCategory = ref('')
const remark = ref('')
const date = ref(new Date().toISOString().split('T')[0])
const categories = EXPENSE_CATEGORIES
const showMilestoneModal = ref(false)
const linkedMilestoneId = ref('')
const editId = ref('')
const isEdit = computed(() => !!editId.value)
const linkedMilestone = computed(() => {
  if (!linkedMilestoneId.value) return null
  return milestoneStore.milestones.find(m => m._id === linkedMilestoneId.value)
})

const selectMilestone = (m) => {
  linkedMilestoneId.value = m ? m._id : ''
  showMilestoneModal.value = false
}

const selectCategory = (id) => { selectedCategory.value = id }
const onDateChange = (e) => { date.value = e.detail.value }

onLoad((query) => {
  if (query.id) {
    editId.value = query.id
    const item = expenseStore.expenses.find(e => e._id === query.id)
    if (item) {
      amount.value = String(item.amount)
      selectedCategory.value = item.category
      remark.value = item.remark || ''
      date.value = item.date
      linkedMilestoneId.value = item.linked_milestone_id || ''
      uni.setNavigationBarTitle({ title: '编辑支出' })
    }
  }
})

const submit = async () => {
  if (!amount.value || !selectedCategory.value) {
    uni.showToast({ title: '请填写完整信息', icon: 'none' })
    return
  }
  uni.showLoading({ title: '保存中...' })
  try {
    const data = {
      amount: parseFloat(amount.value),
      category: selectedCategory.value,
      remark: remark.value,
      date: date.value,
      linked_milestone_id: linkedMilestoneId.value || undefined
    }
    if (isEdit.value) {
      await expenseStore.updateExpense(editId.value, data)
      uni.showToast({ title: '更新成功', icon: 'success' })
    } else {
      await expenseStore.addExpense(data)
      if (linkedMilestoneId.value) {
        const m = milestoneStore.milestones.find(x => x._id === linkedMilestoneId.value)
        if (m) {
          const ids = m.linked_expense_ids || []
          const newExpense = expenseStore.currentBabyExpenses[expenseStore.currentBabyExpenses.length - 1]
          if (newExpense) {
            await milestoneStore.updateMilestone(m._id, { linked_expense_ids: [...ids, newExpense._id] })
          }
        }
      }
      uni.showToast({ title: '记账成功', icon: 'success' })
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
    content: '确定要删除这笔支出记录吗？',
    confirmColor: '#FF4D4F',
    success: async (res) => {
      if (res.confirm) {
        uni.showLoading({ title: '删除中...' })
        try {
          await expenseStore.deleteExpense(editId.value)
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
.amount-input { background: #FFF; border-radius: 16rpx; padding: 60rpx 40rpx; margin-bottom: 20rpx; display: flex; align-items: center; justify-content: center; }
.currency { font-size: 48rpx; color: #999; margin-right: 10rpx; }
.amount { font-size: 72rpx; font-weight: bold; color: #333; text-align: center; }
.category-section { background: #FFF; border-radius: 16rpx; padding: 24rpx; margin-bottom: 20rpx; }
.section-title { font-size: 28rpx; color: #666; margin-bottom: 20rpx; display: block; }
.category-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20rpx; }
.category-item { display: flex; flex-direction: column; align-items: center; padding: 20rpx; border-radius: 12rpx; background: #F8F8F8; &.active { background: #FFE8F0; .category-name { color: #FF6B9D; } } }
.category-icon { font-size: 40rpx; margin-bottom: 8rpx; }
.category-name { font-size: 24rpx; color: #666; }
.form-section { background: #FFF; border-radius: 16rpx; padding: 24rpx; margin-bottom: 20rpx; }
.form-item { display: flex; align-items: center; padding: 20rpx 0; border-bottom: 1rpx solid #F0F0F0; &:last-child { border-bottom: none; } }
.form-label { font-size: 28rpx; color: #333; width: 120rpx; }
.form-input { flex: 1; font-size: 28rpx; color: #333; }
.submit-btn { background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%); border-radius: 16rpx; padding: 32rpx; text-align: center; color: #FFF; font-size: 32rpx; font-weight: bold; margin-top: 40rpx; }
.delete-btn { border-radius: 16rpx; padding: 32rpx; text-align: center; color: #FF4D4F; font-size: 28rpx; margin-top: 20rpx; background: #FFF; }
.link-selector { height: 80rpx; background: #F8F8F8; border-radius: 12rpx; padding: 0 24rpx; display: flex; align-items: center; font-size: 28rpx; color: #333; }
.link-placeholder { color: #CCC; }
.modal-mask { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: flex-end; z-index: 999; }
.modal-content { width: 100%; max-height: 70vh; background: #FFF; border-radius: 24rpx 24rpx 0 0; padding: 32rpx; }
.modal-title { font-size: 32rpx; font-weight: bold; color: #333; margin-bottom: 24rpx; display: block; text-align: center; }
.modal-list { max-height: 50vh; overflow-y: auto; }
.modal-item { padding: 24rpx; border-bottom: 1rpx solid #F0F0F0; font-size: 28rpx; color: #333; &.active { color: #FF6B9D; background: #FFE8F0; border-radius: 8rpx; } }
</style>