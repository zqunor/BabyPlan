<template>
  <view class="container">
    <!-- 步骤指示器 -->
    <view class="steps">
      <view v-for="i in 3" :key="i" :class="['step', { active: step >= i }]">
        <view class="step-dot">{{ i }}</view>
        <text class="step-label">{{ ['选择模块','上传文件','预览确认'][i-1] }}</text>
      </view>
    </view>

    <!-- Step 1: 选择模块 -->
    <view v-if="step === 1" class="step-content">
      <view class="tip-bar">
        <text class="tip-text"><image src="/static/icons/lightbulb.svg" class="tip-icon" /> 导入为增量添加，不会覆盖已有数据，请避免重复导入</text>
      </view>
      <view v-for="key in moduleKeys" :key="key" :class="['module-card', { selected: selectedModule === key }]" @click="selectedModule = key">
        <image :src="MODULE_INFO[key].svgIcon" class="module-svg" />
        <text class="module-name">{{ MODULE_INFO[key].name }}</text>
      </view>
      <!-- 格式说明 -->
      <view v-if="selectedModule" class="format-card">
        <view class="format-title"><text>格式说明</text></view>
        <view class="format-row">
          <text class="format-label">列名：</text>
          <text class="format-value">{{ currentInfo.columns.join('、') }}</text>
        </view>
        <view class="format-row">
          <text class="format-label">必填：</text>
          <text class="format-value">{{ currentInfo.required.join('、') }}</text>
        </view>
        <view v-for="(vals, col) in currentInfo.enums" :key="col" class="format-row">
          <text class="format-label">{{ col }}可选：</text>
          <text class="format-value">{{ vals.join('、') }}</text>
        </view>
        <view class="format-actions">
          <view class="btn btn-outline" @click="onDownloadTemplate"><text>下载模板</text></view>
        </view>
      </view>
      <view class="bottom-bar">
        <view :class="['btn', 'btn-primary', { disabled: !selectedModule }]" @click="selectedModule && (step = 2)"><text>下一步</text></view>
      </view>
    </view>

    <!-- Step 2: 上传文件 -->
    <view v-if="step === 2" class="step-content">
      <view class="upload-area" @click="pickFile">
        <image src="/static/icons/document.svg" class="upload-svg" />
        <text class="upload-text">{{ fileName || '点击选择 CSV 文件' }}</text>
      </view>
      <view class="bottom-bar">
        <view class="btn btn-outline" @click="step = 1"><text>上一步</text></view>
        <view :class="['btn', 'btn-primary', { disabled: !parsedRows.length }]" @click="parsedRows.length && onValidate()"><text>解析验证</text></view>
      </view>
    </view>

    <!-- Step 3: 预览确认 -->
    <view v-if="step === 3" class="step-content">
      <view class="summary-bar">
        <text class="summary-ok"><image src="/static/icons/check-circle.svg" class="summary-icon" /> {{ validRows.length }} 条有效</text>
        <text v-if="errorRows.length" class="summary-err"><image src="/static/icons/cross-circle.svg" class="summary-icon" /> {{ errorRows.length }} 条有误</text>
      </view>
      <!-- 有效数据预览 -->
      <view v-if="validRows.length" class="preview-section">
        <view class="preview-title"><text>有效数据预览</text></view>
        <scroll-view scroll-x class="preview-table">
          <view class="table-row table-header">
            <text v-for="col in currentInfo.columns" :key="col" class="table-cell">{{ col }}</text>
          </view>
          <view v-for="(row, idx) in validRows.slice(0, 20)" :key="'v'+idx" class="table-row">
            <text v-for="col in previewKeys" :key="col" class="table-cell">{{ row[col] ?? '' }}</text>
          </view>
          <view v-if="validRows.length > 20" class="table-row">
            <text class="table-cell more">...还有 {{ validRows.length - 20 }} 条</text>
          </view>
        </scroll-view>
      </view>
      <!-- 错误数据 -->
      <view v-if="errorRows.length" class="preview-section error-section">
        <view class="preview-title"><text>错误数据</text></view>
        <view v-for="(row, idx) in errorRows" :key="'e'+idx" class="error-row">
          <text class="error-line">第 {{ row._rowIndex }} 行：{{ row._errors.join('；') }}</text>
        </view>
      </view>
      <!-- 导入进度 -->
      <view v-if="importing" class="progress-bar">
        <view class="progress-fill" :style="{ width: progressPct + '%' }"></view>
        <text class="progress-text">{{ importedCount }}/{{ validRows.length }}</text>
      </view>
      <!-- 导入结果 -->
      <view v-if="importDone" class="result-card">
        <text class="result-text">导入完成：成功 {{ successCount }} 条，失败 {{ failCount }} 条</text>
      </view>
      <view class="bottom-bar">
        <view v-if="!importing && !importDone" class="btn btn-outline" @click="step = 2"><text>上一步</text></view>
        <view v-if="!importing && !importDone && validRows.length" class="btn btn-primary" @click="onImport"><text>确认导入 ({{ validRows.length }} 条)</text></view>
        <view v-if="importDone" class="btn btn-primary" @click="onFinish"><text>完成</text></view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { parseCSV, validateExpenseRows, validateMilestoneRows, validatePiggybankRows, generateTemplate, downloadCSV, MODULE_INFO } from './csvParser'
import { useExpenseStore } from '@/stores/expense'
import { useMilestoneStore } from '@/stores/milestone'
import { usePiggyBankStore } from '@/stores/piggyBank'

const moduleKeys = ['expense', 'milestone', 'piggybank']
const step = ref(1)
const selectedModule = ref('')
const fileName = ref('')
const parsedRows = ref([])
const validRows = ref([])
const errorRows = ref([])
const importing = ref(false)
const importDone = ref(false)
const importedCount = ref(0)
const successCount = ref(0)
const failCount = ref(0)

const currentInfo = computed(() => MODULE_INFO[selectedModule.value] || {})

const PREVIEW_KEY_MAP = {
  expense: ['date', 'category', 'amount', 'remark'],
  milestone: ['date', 'type', 'title', 'content', 'height', 'weight'],
  piggybank: ['date', 'type', 'amount', 'source', 'title', 'remark']
}
const previewKeys = computed(() => PREVIEW_KEY_MAP[selectedModule.value] || [])
const progressPct = computed(() => validRows.value.length ? Math.round(importedCount.value / validRows.value.length * 100) : 0)

const onDownloadTemplate = () => {
  const text = generateTemplate(selectedModule.value)
  downloadCSV(text, `${selectedModule.value}_template.csv`)
}

const pickFile = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.csv'
  input.onchange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    fileName.value = file.name
    const reader = new FileReader()
    reader.onload = (ev) => {
      parsedRows.value = parseCSV(ev.target.result, selectedModule.value)
      if (!parsedRows.value.length) {
        uni.showToast({ title: '未解析到数据，请检查文件格式', icon: 'none' })
      }
    }
    reader.readAsText(file, 'UTF-8')
  }
  input.click()
}

const validators = { expense: validateExpenseRows, milestone: validateMilestoneRows, piggybank: validatePiggybankRows }

const onValidate = () => {
  const result = validators[selectedModule.value](parsedRows.value)
  validRows.value = result.valid
  errorRows.value = result.errors
  step.value = 3
}

const onImport = async () => {
  importing.value = true
  importedCount.value = 0
  successCount.value = 0
  failCount.value = 0
  const expenseStore = useExpenseStore()
  const milestoneStore = useMilestoneStore()
  const piggyBankStore = usePiggyBankStore()
  const batchFn = { expense: (items) => expenseStore.batchAddExpenses(items), milestone: (items) => milestoneStore.batchAddMilestones(items), piggybank: (items) => piggyBankStore.batchAddRecords(items) }
  const items = validRows.value
  const fn = batchFn[selectedModule.value]
  // Import in chunks of 10 for progress feedback
  for (let i = 0; i < items.length; i += 10) {
    const chunk = items.slice(i, i + 10)
    const results = await fn(chunk)
    results.forEach(r => { if (r.success) successCount.value++; else failCount.value++ })
    importedCount.value = Math.min(i + 10, items.length)
  }
  importing.value = false
  importDone.value = true
}

const onFinish = () => {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.container { min-height: 100vh; background: #F8F8F8; padding: 20rpx; }
.steps { display: flex; justify-content: center; gap: 40rpx; padding: 30rpx 0; }
.step { display: flex; flex-direction: column; align-items: center; opacity: 0.4; }
.step.active { opacity: 1; }
.step-dot { width: 48rpx; height: 48rpx; border-radius: 50%; background: #FF6B9D; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 24rpx; }
.step-label { font-size: 22rpx; color: #666; margin-top: 8rpx; }
.step-content { padding: 10rpx 0; }
.module-card { display: flex; align-items: center; background: #fff; border-radius: 16rpx; padding: 30rpx; margin-bottom: 16rpx; border: 2rpx solid #eee; }
.module-card.selected { border-color: #FF6B9D; background: #FFF5F8; }
.module-svg { width: 40rpx; height: 40rpx; margin-right: 20rpx; }
.module-name { font-size: 30rpx; color: #333; }
.format-card { background: #fff; border-radius: 16rpx; padding: 24rpx; margin-top: 20rpx; }
.format-title { font-size: 28rpx; font-weight: bold; color: #333; margin-bottom: 16rpx; }
.format-row { display: flex; padding: 8rpx 0; }
.format-label { font-size: 24rpx; color: #999; min-width: 140rpx; }
.format-value { font-size: 24rpx; color: #333; flex: 1; }
.format-actions { margin-top: 16rpx; }
.tip-bar { background: #FFF8E6; border-radius: 12rpx; padding: 16rpx 20rpx; margin-bottom: 16rpx; display: flex; align-items: center; }
.tip-icon { width: 28rpx; height: 28rpx; margin-right: 8rpx; vertical-align: middle; }
.tip-text { font-size: 24rpx; color: #B8860B; display: flex; align-items: center; }
.upload-area { background: #fff; border-radius: 16rpx; padding: 60rpx; display: flex; flex-direction: column; align-items: center; border: 2rpx dashed #ccc; margin-bottom: 20rpx; }
.upload-svg { width: 80rpx; height: 80rpx; margin-bottom: 16rpx; }
.upload-text { font-size: 26rpx; color: #999; }
.summary-bar { display: flex; gap: 30rpx; padding: 20rpx; background: #fff; border-radius: 16rpx; margin-bottom: 16rpx; }
.summary-ok { font-size: 28rpx; color: #52C41A; display: flex; align-items: center; }
.summary-err { font-size: 28rpx; color: #FF4D4F; display: flex; align-items: center; }
.summary-icon { width: 32rpx; height: 32rpx; margin-right: 8rpx; }
.preview-section { background: #fff; border-radius: 16rpx; padding: 20rpx; margin-bottom: 16rpx; }
.preview-title { font-size: 26rpx; font-weight: bold; color: #333; margin-bottom: 12rpx; }
.preview-table { white-space: nowrap; }
.table-row { display: flex; border-bottom: 1rpx solid #f0f0f0; }
.table-header .table-cell { font-weight: bold; background: #fafafa; }
.table-cell { min-width: 140rpx; padding: 12rpx 16rpx; font-size: 22rpx; color: #333; }
.table-cell.more { color: #999; }
.error-section { border: 2rpx solid #FFE0E0; }
.error-row { padding: 12rpx 0; border-bottom: 1rpx solid #f0f0f0; }
.error-line { font-size: 24rpx; color: #FF4D4F; }
.progress-bar { height: 40rpx; background: #eee; border-radius: 20rpx; margin: 20rpx 0; position: relative; overflow: hidden; }
.progress-fill { height: 100%; background: #FF6B9D; border-radius: 20rpx; transition: width 0.3s; }
.progress-text { position: absolute; top: 0; left: 0; right: 0; text-align: center; line-height: 40rpx; font-size: 22rpx; color: #333; }
.result-card { background: #F6FFED; border-radius: 16rpx; padding: 24rpx; margin-bottom: 16rpx; }
.result-text { font-size: 28rpx; color: #52C41A; }
.bottom-bar { display: flex; gap: 20rpx; padding: 30rpx 0; }
.btn { flex: 1; height: 80rpx; border-radius: 40rpx; display: flex; align-items: center; justify-content: center; font-size: 28rpx; }
.btn-primary { background: #FF6B9D; color: #fff; }
.btn-outline { background: #fff; color: #FF6B9D; border: 2rpx solid #FF6B9D; }
.btn.disabled { opacity: 0.4; }
</style>
