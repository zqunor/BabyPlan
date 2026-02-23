<template>
  <view class="container">
    <view class="tip-card">
      <text class="tip-title">📋 智能记账</text>
      <text class="tip-desc">粘贴支付宝、微信或银行的支付通知，自动识别金额和商户信息</text>
    </view>

    <view class="input-section">
      <textarea v-model="inputText" placeholder="粘贴支付通知内容，例如：&#10;支付宝通知：您已成功付款50.00元&#10;微信支付：消费30.00元 商户：母婴用品店" class="text-area" @input="onInput" />
      <view class="action-row">
        <view class="clear-btn" @click="clearInput"><text>清空</text></view>
        <view class="parse-btn" @click="parseText"><text>识别</text></view>
      </view>
    </view>

    <view v-if="parsed" class="result-section">
      <text class="section-title">识别结果</text>
      <view class="form-section">
        <view class="form-item">
          <text class="form-label">金额</text>
          <input v-model="amount" type="digit" class="form-input" />
        </view>
        <view class="form-item">
          <text class="form-label">日期</text>
          <picker mode="date" :value="date" @change="e => date = e.detail.value">
            <view class="form-input picker">{{ date }}</view>
          </picker>
        </view>
        <view class="form-item">
          <text class="form-label">备注</text>
          <input v-model="remark" placeholder="添加备注" class="form-input" />
        </view>
      </view>
      <view class="submit-btn" @click="submit"><text>保存</text></view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { useExpenseStore } from '@/stores/expense'
import { EXPENSE_CATEGORIES } from '@/utils/constants'
import { parseNotification } from '@/utils/notificationParser'

const expenseStore = useExpenseStore()
const categories = EXPENSE_CATEGORIES

const inputText = ref('')
const parsed = ref(false)
const amount = ref('')
const selectedCategory = ref('')
const date = ref(new Date().toISOString().split('T')[0])
const remark = ref('')

const onInput = () => { parsed.value = false }

const clearInput = () => {
  inputText.value = ''
  parsed.value = false
  amount.value = ''
  selectedCategory.value = ''
  remark.value = ''
  date.value = new Date().toISOString().split('T')[0]
}

const parseText = () => {
  if (!inputText.value.trim()) {
    uni.showToast({ title: '请粘贴通知内容', icon: 'none' })
    return
  }
  const result = parseNotification(inputText.value)
  if (!result) {
    uni.showToast({ title: '未能识别金额信息', icon: 'none' })
    return
  }
  amount.value = String(result.amount)
  date.value = result.date
  remark.value = result.merchant
  parsed.value = true
  uni.showToast({ title: '识别成功', icon: 'success' })
}

const submit = async () => {
  if (!amount.value || !selectedCategory.value) {
    uni.showToast({ title: '请填写金额并选择分类', icon: 'none' })
    return
  }
  uni.showLoading({ title: '保存中...' })
  try {
    await expenseStore.addExpense({
      amount: parseFloat(amount.value),
      category: selectedCategory.value,
      remark: remark.value,
      date: date.value
    })
    uni.showToast({ title: '记账成功', icon: 'success' })
    setTimeout(() => uni.navigateBack(), 1500)
  } catch (e) {
    uni.showToast({ title: '保存失败', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}
</script>

<style lang="scss" scoped>
.container { min-height: 100vh; background: #F8F8F8; padding: 20rpx; }
.tip-card { background: #FFF; border-radius: 16rpx; padding: 24rpx; margin-bottom: 20rpx; }
.tip-title { font-size: 32rpx; font-weight: bold; color: #333; display: block; margin-bottom: 8rpx; }
.tip-desc { font-size: 26rpx; color: #999; display: block; }
.input-section { background: #FFF; border-radius: 16rpx; padding: 24rpx; margin-bottom: 20rpx; }
.text-area { width: 100%; height: 240rpx; background: #F8F8F8; border-radius: 12rpx; padding: 20rpx; font-size: 28rpx; }
.action-row { display: flex; gap: 20rpx; margin-top: 20rpx; }
.clear-btn { flex: 1; height: 72rpx; background: #F0F0F0; border-radius: 12rpx; display: flex; align-items: center; justify-content: center; font-size: 28rpx; color: #666; }
.parse-btn { flex: 2; height: 72rpx; background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%); border-radius: 12rpx; display: flex; align-items: center; justify-content: center; font-size: 28rpx; color: #FFF; font-weight: bold; }
.result-section { margin-bottom: 20rpx; }
.section-title { font-size: 32rpx; font-weight: bold; color: #333; margin-bottom: 16rpx; display: block; }
.form-section { background: #FFF; border-radius: 16rpx; padding: 24rpx; margin-bottom: 20rpx; }
.form-item { margin-bottom: 24rpx; &:last-child { margin-bottom: 0; } }
.form-label { font-size: 28rpx; color: #333; margin-bottom: 12rpx; display: block; }
.form-input { height: 80rpx; background: #F8F8F8; border-radius: 12rpx; padding: 0 24rpx; font-size: 28rpx; &.picker { line-height: 80rpx; color: #333; } }
.category-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16rpx; }
.category-item { display: flex; flex-direction: column; align-items: center; padding: 16rpx; border-radius: 12rpx; background: #F8F8F8; &.active { background: #FFE8F0; .cat-name { color: #FF6B9D; } } }
.cat-icon { font-size: 36rpx; margin-bottom: 4rpx; }
.cat-name { font-size: 22rpx; color: #666; }
.submit-btn { background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%); border-radius: 16rpx; padding: 32rpx; text-align: center; color: #FFF; font-size: 32rpx; font-weight: bold; }
</style>