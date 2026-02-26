<template>
  <view class="page">
    <view class="tip-card">
      <view class="tip-header">
        <image src="/static/icons/clipboard.svg" class="tip-icon" />
        <text class="tip-title">智能记账</text>
      </view>
      <text class="tip-desc">粘贴支付宝、微信或银行的支付通知，自动识别金额和商户信息</text>
    </view>

    <view class="input-card">
      <textarea
        v-model="inputText"
        placeholder="粘贴支付宝、微信或银行的支付通知，自动识别金额和商户"
        class="text-area"
        @input="onInput"
      />
      <view class="action-row">
        <view class="action-btn clear-btn" @click="clearInput"><text>清空</text></view>
        <view class="action-btn paste-btn" @click="pasteFromClipboard"><text>粘贴</text></view>
        <view class="action-btn parse-btn" @click="parseText"><text>识别</text></view>
      </view>
    </view>

    <view v-if="parsed" class="result-card">
      <text class="card-title">识别结果</text>
      <view class="form-section">
        <view class="form-row">
          <text class="form-label">金额</text>
          <input v-model="amount" type="digit" class="form-input" />
        </view>
        <view class="form-divider"></view>
        <view class="form-row">
          <text class="form-label">日期</text>
          <picker mode="date" :value="date" :end="today" @change="e => date = e.detail.value">
            <view class="form-input picker">
              <text>{{ date }}</text>
              <image src="/static/icons/arrow-right.svg" class="picker-arrow" />
            </view>
          </picker>
        </view>
        <view class="form-divider"></view>
        <view class="form-row">
          <text class="form-label">备注</text>
          <input v-model="remark" placeholder="添加备注" class="form-input" />
        </view>
      </view>

      <text class="card-title">选择分类</text>
      <view class="category-grid">
        <view
          v-for="cat in categories"
          :key="cat.id"
          class="category-item"
          :class="{ active: selectedCategory === cat.id }"
          @click="selectCategory(cat.id)"
        >
          <view
            class="cat-icon-wrap"
            :style="{
              background: selectedCategory === cat.id ? cat.color + '20' : 'rgba(248,250,252,0.8)',
            }"
          >
            <image :src="cat.svgIcon" class="category-svg" />
          </view>
          <text class="category-name">{{ cat.name }}</text>
        </view>
      </view>

      <view class="submit-btn" :class="{ disabled: submitting }" @click="submit">
        <text>保存</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { useExpenseStore } from '@/stores/expense'
import { EXPENSE_CATEGORIES } from '@/utils/constants'
import { parseNotification } from './notificationParser'

const expenseStore = useExpenseStore()
const categories = EXPENSE_CATEGORIES
const today = new Date().toISOString().split('T')[0]

const inputText = ref('')
const parsed = ref(false)
const amount = ref('')
const selectedCategory = ref('')
const date = ref(today)
const remark = ref('')
const submitting = ref(false)

// 商户关键词 → 分类自动推断
const MERCHANT_CATEGORY_MAP = [
  { keywords: ['奶粉', '母婴', '辅食', '奶瓶', '吸奶', '配方'], category: 'food' },
  { keywords: ['纸巾', '湿巾', '洗衣', '洗护', '沐浴', '日用'], category: 'daily' },
  { keywords: ['尿不湿', '尿片', '纸尿裤', '拉拉裤'], category: 'diaper' },
  { keywords: ['药店', '医院', '诊所', '药房', '医疗', '体检', '挂号'], category: 'medical' },
  { keywords: ['早教', '绘本', '课程', '培训', '教育', '学习'], category: 'education' },
  { keywords: ['玩具', '积木', '乐高'], category: 'toy' },
  { keywords: ['童装', '衣服', '鞋子', '帽子', '袜子', '衣物'], category: 'clothes' },
]

const inferCategory = (text) => {
  const lower = text.toLowerCase()
  for (const rule of MERCHANT_CATEGORY_MAP) {
    if (rule.keywords.some(kw => lower.includes(kw))) return rule.category
  }
  return ''
}

const selectCategory = (id) => { selectedCategory.value = id }
const onInput = () => { parsed.value = false }

const clearInput = () => {
  inputText.value = ''
  parsed.value = false
  amount.value = ''
  selectedCategory.value = ''
  remark.value = ''
  date.value = today
}

const pasteFromClipboard = () => {
  uni.getClipboardData({
    success: (res) => {
      if (res.data) {
        inputText.value = res.data
        parsed.value = false
        uni.showToast({ title: '已粘贴', icon: 'success' })
      } else {
        uni.showToast({ title: '剪贴板为空', icon: 'none' })
      }
    },
    fail: () => {
      uni.showToast({ title: '读取剪贴板失败', icon: 'none' })
    }
  })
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
  // 自动推断分类
  const inferred = inferCategory(inputText.value + ' ' + (result.merchant || ''))
  if (inferred) selectedCategory.value = inferred
  parsed.value = true
  uni.showToast({ title: '识别成功', icon: 'success' })
}

const submit = async () => {
  if (submitting.value) return
  if (!amount.value || !selectedCategory.value) {
    uni.showToast({ title: '请填写金额并选择分类', icon: 'none' })
    return
  }
  submitting.value = true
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
    submitting.value = false
  }
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: linear-gradient(180deg, #fdf2f8 0%, #fbe8f0 40%, #fde8ef 100%);
  padding: 20rpx 28rpx;
  padding-bottom: 120rpx;
}
.tip-card {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  border-radius: 24rpx;
  padding: 28rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(244, 114, 182, 0.08);
}
.tip-header {
  display: flex;
  align-items: center;
  margin-bottom: 8rpx;
}
.tip-icon { width: 36rpx; height: 36rpx; margin-right: 10rpx; }
.tip-title { font-size: 32rpx; font-weight: 700; color: #1f2937; }
.tip-desc { font-size: 26rpx; color: #9ca3af; display: block; }

.input-card {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  border-radius: 24rpx;
  padding: 28rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(244, 114, 182, 0.08);
}
.text-area {
  width: 100%;
  height: 240rpx;
  background: rgba(248, 250, 252, 0.8);
  border-radius: 16rpx;
  padding: 20rpx;
  font-size: 28rpx;
  color: #374151;
}
.action-row { display: flex; gap: 16rpx; margin-top: 20rpx; }
.action-btn {
  height: 72rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
}
.clear-btn { flex: 1; background: rgba(248, 250, 252, 0.8); color: #6b7280; }
.paste-btn { flex: 1; background: rgba(248, 250, 252, 0.8); color: #3b82f6; font-weight: 600; }
.parse-btn {
  flex: 2;
  background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%);
  color: #fff;
  font-weight: 700;
}

.result-card {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  border-radius: 24rpx;
  padding: 28rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(244, 114, 182, 0.08);
}
.card-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 20rpx;
  display: block;
}
.form-section { margin-bottom: 24rpx; }
.form-row {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
}
.form-label {
  font-size: 28rpx;
  color: #6b7280;
  width: 120rpx;
  flex-shrink: 0;
}
.form-input {
  flex: 1;
  font-size: 28rpx;
  color: #1f2937;
  background: transparent;
  &.picker {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
}
.form-divider {
  height: 1rpx;
  background: rgba(244, 114, 182, 0.08);
}
.picker-arrow { width: 28rpx; height: 28rpx; opacity: 0.4; }
.category-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20rpx;
  margin-bottom: 28rpx;
}
.category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  &.active .category-name { color: #FF6B9D; font-weight: 600; }
}
.cat-icon-wrap {
  width: 80rpx;
  height: 80rpx;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}
.category-svg { width: 40rpx; height: 40rpx; }
.category-name { font-size: 22rpx; color: #6b7280; }

.submit-btn {
  background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%);
  border-radius: 20rpx;
  padding: 32rpx;
  text-align: center;
  color: #fff;
  font-size: 32rpx;
  font-weight: 700;
  box-shadow: 0 8rpx 24rpx rgba(244, 114, 182, 0.25);
  letter-spacing: 2rpx;
  &.disabled { opacity: 0.6; }
}
</style>