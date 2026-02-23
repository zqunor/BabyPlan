<template>
  <view class="container">
    <view class="form-section">
      <view class="form-item">
        <text class="form-label">类型</text>
        <view class="type-grid">
          <view
            v-for="t in types"
            :key="t.id"
            class="type-item"
            :class="{ active: milestoneType === t.id }"
            @click="milestoneType = t.id"
          >
            <text class="type-icon">{{ t.icon }}</text>
            <text class="type-name">{{ t.name }}</text>
          </view>
        </view>
      </view>

      <view class="form-item">
        <text class="form-label">标题</text>
        <input v-model="title" placeholder="记录标题" class="form-input" />
      </view>

      <view class="form-item">
        <text class="form-label">内容</text>
        <textarea v-model="content" placeholder="详细描述..." class="form-textarea" />
      </view>

      <view class="form-item">
        <text class="form-label">日期</text>
        <picker mode="date" :value="date" @change="e => date = e.detail.value">
          <view class="form-input picker">{{ date }}</view>
        </picker>
      </view>

      <view v-if="milestoneType === 'growth'" class="form-item">
        <text class="form-label">身高体重</text>
        <view class="growth-row">
          <input v-model="height" type="digit" placeholder="身高cm" class="form-input short" />
          <input v-model="weight" type="digit" placeholder="体重kg" class="form-input short" />
        </view>
      </view>

      <view class="form-item">
        <text class="form-label">照片</text>
        <view class="image-grid">
          <image v-for="(img, idx) in images" :key="idx" :src="img" class="image-item" @click="previewImage(idx)" />
          <view v-if="images.length < 9" class="image-add" @click="chooseImage">
            <text>+</text>
          </view>
        </view>
      </view>

      <view class="form-item">
        <text class="form-label">关联支出</text>
        <view class="link-selector" @click="showExpenseModal = true">
          <text v-if="linkedExpenses.length">已选 {{ linkedExpenses.length }} 笔支出</text>
          <text v-else class="link-placeholder">选择关联的支出记录（可选）</text>
        </view>
      </view>
    </view>

    <view v-if="showExpenseModal" class="modal-mask" @click="showExpenseModal = false">
      <view class="modal-content" @click.stop>
        <text class="modal-title">选择支出记录</text>
        <view class="modal-list">
          <view v-for="e in expenseStore.currentBabyExpenses" :key="e._id" class="modal-item" :class="{ active: linkedExpenseIds.includes(e._id) }" @click="toggleExpense(e._id)">
            <text>{{ getCatName(e.category) }} ¥{{ e.amount }} ({{ e.date }})</text>
          </view>
        </view>
        <view class="modal-confirm" @click="showExpenseModal = false"><text>确定</text></view>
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
import { useMilestoneStore } from '@/stores/milestone'
import { useExpenseStore } from '@/stores/expense'
import { chooseAndUpload } from '@/api/upload'
import { MILESTONE_TYPES, EXPENSE_CATEGORIES } from '@/utils/constants'

const milestoneStore = useMilestoneStore()
const expenseStore = useExpenseStore()

const types = ref(MILESTONE_TYPES)
const milestoneType = ref('daily')
const title = ref('')
const content = ref('')
const date = ref(new Date().toISOString().split('T')[0])
const height = ref('')
const weight = ref('')
const images = ref([])
const showExpenseModal = ref(false)
const linkedExpenseIds = ref([])
const editId = ref('')
const isEdit = computed(() => !!editId.value)
const linkedExpenses = computed(() => {
  return expenseStore.currentBabyExpenses.filter(e => linkedExpenseIds.value.includes(e._id))
})

const getCatName = (id) => EXPENSE_CATEGORIES.find(c => c.id === id)?.name || id

const toggleExpense = (id) => {
  const idx = linkedExpenseIds.value.indexOf(id)
  if (idx >= 0) linkedExpenseIds.value.splice(idx, 1)
  else linkedExpenseIds.value.push(id)
}

const chooseImage = async () => {
  try {
    const urls = await chooseAndUpload(3)
    images.value.push(...urls)
  } catch (e) {
    console.error(e)
  }
}

const previewImage = (idx) => {
  uni.previewImage({ urls: images.value, current: idx })
}

onLoad((query) => {
  if (query.id) {
    editId.value = query.id
    const item = milestoneStore.milestones.find(m => m._id === query.id)
    if (item) {
      milestoneType.value = item.type || 'daily'
      title.value = item.title || ''
      content.value = item.content || ''
      date.value = item.date || new Date().toISOString().split('T')[0]
      height.value = item.height ? String(item.height) : ''
      weight.value = item.weight ? String(item.weight) : ''
      images.value = item.images ? [...item.images] : []
      linkedExpenseIds.value = item.linked_expense_ids ? [...item.linked_expense_ids] : []
      uni.setNavigationBarTitle({ title: '编辑记录' })
    }
  }
})

const submit = async () => {
  if (!title.value) {
    uni.showToast({ title: '请输入标题', icon: 'none' })
    return
  }
  uni.showLoading({ title: '保存中...' })
  try {
    const data = {
      type: milestoneType.value,
      title: title.value,
      content: content.value,
      date: date.value,
      images: images.value,
      linked_expense_ids: linkedExpenseIds.value.length ? linkedExpenseIds.value : undefined
    }
    if (milestoneType.value === 'growth') {
      if (height.value) data.height = parseFloat(height.value)
      if (weight.value) data.weight = parseFloat(weight.value)
    }
    if (isEdit.value) {
      await milestoneStore.updateMilestone(editId.value, data)
      uni.showToast({ title: '更新成功', icon: 'success' })
    } else {
      await milestoneStore.addMilestone(data)
      if (linkedExpenseIds.value.length) {
        const newM = milestoneStore.currentBabyMilestones[0]
        if (newM) {
          for (const eid of linkedExpenseIds.value) {
            await expenseStore.updateExpense(eid, { linked_milestone_id: newM._id })
          }
        }
      }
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
    content: `确定要删除"${title.value}"吗？`,
    confirmColor: '#FF4D4F',
    success: async (res) => {
      if (res.confirm) {
        uni.showLoading({ title: '删除中...' })
        try {
          await milestoneStore.deleteMilestone(editId.value)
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
.form-section { background: #FFF; border-radius: 16rpx; padding: 24rpx; margin-bottom: 20rpx; }
.form-item { margin-bottom: 24rpx; }
.form-label { font-size: 28rpx; color: #333; margin-bottom: 12rpx; display: block; }
.form-input { height: 80rpx; background: #F8F8F8; border-radius: 12rpx; padding: 0 24rpx; font-size: 28rpx; &.picker { line-height: 80rpx; color: #333; } &.short { flex: 1; } }
.form-textarea { width: 100%; height: 200rpx; background: #F8F8F8; border-radius: 12rpx; padding: 20rpx 24rpx; font-size: 28rpx; }
.type-grid { display: flex; flex-wrap: wrap; gap: 16rpx; }
.type-item { padding: 16rpx 24rpx; background: #F8F8F8; border-radius: 12rpx; display: flex; align-items: center; gap: 8rpx; &.active { background: #FFE8F0; } }
.type-icon { font-size: 32rpx; }
.type-name { font-size: 26rpx; color: #333; }
.growth-row { display: flex; gap: 16rpx; }
.image-grid { display: flex; flex-wrap: wrap; gap: 12rpx; }
.image-item { width: 200rpx; height: 200rpx; border-radius: 12rpx; }
.image-add { width: 200rpx; height: 200rpx; background: #F8F8F8; border-radius: 12rpx; display: flex; align-items: center; justify-content: center; font-size: 64rpx; color: #CCC; }
.submit-btn { background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%); border-radius: 16rpx; padding: 32rpx; text-align: center; color: #FFF; font-size: 32rpx; font-weight: bold; }
.delete-btn { border-radius: 16rpx; padding: 32rpx; text-align: center; color: #FF4D4F; font-size: 28rpx; margin-top: 20rpx; background: #FFF; }
.link-selector { height: 80rpx; background: #F8F8F8; border-radius: 12rpx; padding: 0 24rpx; display: flex; align-items: center; font-size: 28rpx; color: #333; }
.link-placeholder { color: #CCC; }
.modal-mask { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: flex-end; z-index: 999; }
.modal-content { width: 100%; max-height: 70vh; background: #FFF; border-radius: 24rpx 24rpx 0 0; padding: 32rpx; }
.modal-title { font-size: 32rpx; font-weight: bold; color: #333; margin-bottom: 24rpx; display: block; text-align: center; }
.modal-list { max-height: 50vh; overflow-y: auto; }
.modal-item { padding: 24rpx; border-bottom: 1rpx solid #F0F0F0; font-size: 28rpx; color: #333; &.active { color: #FF6B9D; background: #FFE8F0; border-radius: 8rpx; } }
.modal-confirm { margin-top: 20rpx; background: #FF6B9D; border-radius: 12rpx; padding: 20rpx; text-align: center; color: #FFF; font-size: 28rpx; }
</style>
