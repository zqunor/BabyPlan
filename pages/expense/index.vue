<template>
  <view class="page">
    <!-- 智能识别折叠区 -->
    <view v-if="!isEdit" class="smart-section">
      <view class="smart-header" @click="smartExpanded = !smartExpanded">
        <view class="smart-title-row">
          <image src="/static/icons/clipboard.svg" class="smart-icon" />
          <text class="smart-title">智能识别</text>
        </view>
        <image
          src="/static/icons/arrow-right.svg"
          class="smart-arrow"
          :class="{ expanded: smartExpanded }"
        />
      </view>
      <text v-if="!smartExpanded" class="smart-hint">粘贴支付通知，自动填充表单</text>
      <view v-if="smartExpanded" class="smart-body">
        <textarea
          v-model="smartInputText"
          placeholder="粘贴支付宝、微信或银行的支付通知内容"
          class="smart-textarea"
        />
        <view class="smart-btn-row">
          <view class="smart-btn smart-btn-clear" @click="clearSmart">
            <text>清空</text>
          </view>
          <view class="smart-btn smart-btn-paste" @click="pasteFromClipboard">
            <text>粘贴</text>
          </view>
          <view class="smart-btn smart-btn-parse" @click="parseSmart">
            <text>识别</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 金额输入 -->
    <view class="amount-card">
      <view class="amount-bg"></view>
      <view class="amount-content">
        <text class="amount-prefix">¥</text>
        <input
          type="digit"
          v-model="amount"
          placeholder="0.00"
          class="amount-input"
          focus
        />
      </view>
    </view>

    <!-- 分类选择 -->
    <view class="form-card">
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
              background:
                selectedCategory === cat.id
                  ? cat.color + '20'
                  : 'rgba(248,250,252,0.8)',
            }"
          >
            <image :src="cat.svgIcon" class="category-svg" />
          </view>
          <text class="category-name">{{ cat.name }}</text>
        </view>
      </view>
    </view>

    <!-- 数量/尺码（条件显示） -->
    <view v-if="showExtraFields" class="form-card">
      <view v-if="selectedCategory === 'food' || selectedCategory === 'diaper'" class="form-row">
        <text class="form-label">数量</text>
        <view class="quantity-input-wrap">
          <input
            type="number"
            v-model="quantity"
            placeholder="填写数量"
            class="form-input quantity-input"
          />
          <text class="quantity-unit">{{ categoryUnit }}</text>
        </view>
      </view>
      <view v-if="selectedCategory === 'food'" class="form-row">
        <text class="form-label">段数</text>
        <view class="chip-row">
          <view
            v-for="s in FORMULA_STAGES"
            :key="s"
            class="chip"
            :class="{ active: formulaStage === s }"
            @click="formulaStage = formulaStage === s ? '' : s"
          >
            <text>{{ s }}</text>
          </view>
        </view>
      </view>
      <view v-if="selectedCategory === 'diaper'" class="form-row">
        <text class="form-label">尺码</text>
        <view class="chip-row">
          <view
            v-for="s in DIAPER_SIZES"
            :key="s"
            class="chip"
            :class="{ active: diaperSize === s }"
            @click="diaperSize = diaperSize === s ? '' : s"
          >
            <text>{{ s }}</text>
          </view>
        </view>
      </view>
      <view v-if="selectedCategory === 'clothes'" class="form-row">
        <text class="form-label">尺码</text>
        <input
          v-model="clothesSize"
          placeholder="如：80、90、100"
          class="form-input"
        />
      </view>
    </view>

    <!-- 详细信息 -->
    <view class="form-card">
      <view class="form-row">
        <text class="form-label">备注</text>
        <input
          v-model="remark"
          placeholder="添加备注（可选）"
          class="form-input"
        />
      </view>
      <view class="form-divider"></view>
      <view class="form-row">
        <text class="form-label">日期</text>
        <picker mode="date" :value="date" :end="today" @change="onDateChange">
          <view class="form-input picker">
            <text>{{ date }}</text>
            <image src="/static/icons/arrow-right.svg" class="picker-arrow" />
          </view>
        </picker>
      </view>
      <view class="form-divider"></view>
      <view class="form-row" @click="showMilestoneModal = true">
        <text class="form-label">关联记录</text>
        <view class="form-input picker">
          <text v-if="linkedMilestone" class="link-text">{{
            linkedMilestone.title
          }}</text>
          <text v-else class="link-placeholder">选择关联的成长记录</text>
          <image src="/static/icons/arrow-right.svg" class="picker-arrow" />
        </view>
      </view>
    </view>

    <!-- 关联记录弹窗 -->
    <view
      v-if="showMilestoneModal"
      class="modal-mask"
      @click="showMilestoneModal = false"
    >
      <view class="modal-sheet" @click.stop>
        <view class="sheet-handle"></view>
        <text class="sheet-title">选择成长记录</text>
        <scroll-view scroll-y class="sheet-scroll">
          <view class="sheet-item" @click="selectMilestone(null)">
            <text>不关联</text>
          </view>
          <view v-if="sameDateMilestones.length === 0" class="sheet-empty">
            <text>{{ date }} 无成长记录</text>
          </view>
          <view
            v-for="m in sameDateMilestones"
            :key="m._id"
            class="sheet-item"
            :class="{ active: linkedMilestoneId === m._id }"
            @click="selectMilestone(m)"
          >
            <text class="sheet-item-title">{{ m.title }}</text>
            <text class="sheet-item-date">{{ m.date }}</text>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- 操作按钮 -->
    <view class="submit-btn" :class="{ disabled: submitting }" @click="submit">
      <text>{{ isEdit ? "更新" : "保存" }}</text>
    </view>

    <view v-if="isEdit" class="delete-btn" @click="deleteRecord">
      <image src="/static/icons/trash.svg" class="delete-icon" />
      <text>删除记录</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { useExpenseStore } from "@/stores/expense";
import { useMilestoneStore } from "@/stores/milestone";
import { EXPENSE_CATEGORIES } from "@/utils/constants";
import { parseNotification } from "./notificationParser";

const expenseStore = useExpenseStore();
const milestoneStore = useMilestoneStore();

const amount = ref("");
const selectedCategory = ref("");
const remark = ref("");
const date = ref(new Date().toISOString().split("T")[0]);
const today = new Date().toISOString().split("T")[0];
const categories = EXPENSE_CATEGORIES;
const showMilestoneModal = ref(false);
const linkedMilestoneId = ref("");
const editId = ref("");
const submitting = ref(false);
const isEdit = computed(() => !!editId.value);
const quantity = ref("");
const clothesSize = ref("");
const formulaStage = ref("");
const diaperSize = ref("");

const FORMULA_STAGES = ['1段', '2段', '3段', '4段'];
const DIAPER_SIZES = ['NB', 'S', 'M', 'L', 'XL', 'XXL'];
const CATEGORY_UNITS = { food: '罐', diaper: '片' };
const showExtraFields = computed(() => ['food', 'diaper', 'clothes'].includes(selectedCategory.value));
const categoryUnit = computed(() => CATEGORY_UNITS[selectedCategory.value] || '');

// 智能识别
const smartExpanded = ref(false);
const smartInputText = ref('');

const MERCHANT_CATEGORY_MAP = [
  { keywords: ['奶粉', '母婴', '辅食', '奶瓶', '吸奶', '配方'], category: 'food' },
  { keywords: ['纸巾', '湿巾', '洗衣', '洗护', '沐浴', '日用'], category: 'daily' },
  { keywords: ['尿不湿', '尿片', '纸尿裤', '拉拉裤'], category: 'diaper' },
  { keywords: ['药店', '医院', '诊所', '药房', '医疗', '体检', '挂号'], category: 'medical' },
  { keywords: ['早教', '绘本', '课程', '培训', '教育', '学习'], category: 'education' },
  { keywords: ['玩具', '积木', '乐高'], category: 'toy' },
  { keywords: ['童装', '衣服', '鞋子', '帽子', '袜子', '衣物'], category: 'clothes' },
];

const inferCategory = (text) => {
  const lower = text.toLowerCase();
  for (const rule of MERCHANT_CATEGORY_MAP) {
    if (rule.keywords.some(kw => lower.includes(kw))) return rule.category;
  }
  return '';
};

const pasteFromClipboard = () => {
  uni.getClipboardData({
    success: (res) => {
      if (res.data) {
        smartInputText.value = res.data;
        uni.showToast({ title: '已粘贴', icon: 'success' });
      } else {
        uni.showToast({ title: '剪贴板为空', icon: 'none' });
      }
    },
    fail: () => {
      uni.showToast({ title: '读取剪贴板失败', icon: 'none' });
    }
  });
};

const clearSmart = () => {
  smartInputText.value = '';
};

const parseSmart = () => {
  if (!smartInputText.value.trim()) {
    uni.showToast({ title: '请粘贴通知内容', icon: 'none' });
    return;
  }
  const result = parseNotification(smartInputText.value);
  if (!result) {
    uni.showToast({ title: '未能识别金额信息', icon: 'none' });
    return;
  }
  amount.value = String(result.amount);
  date.value = result.date;
  remark.value = result.merchant;
  const inferred = inferCategory(smartInputText.value + ' ' + (result.merchant || ''));
  if (inferred) selectedCategory.value = inferred;
  smartExpanded.value = false;
  uni.showToast({ title: '识别成功', icon: 'success' });
};
const sameDateMilestones = computed(() => {
  return milestoneStore.currentBabyMilestones.filter(m => m.date === date.value);
});
const linkedMilestone = computed(() => {
  if (!linkedMilestoneId.value) return null;
  return milestoneStore.currentBabyMilestones.find(
    (m) => m._id === linkedMilestoneId.value,
  );
});

const selectMilestone = (m) => {
  linkedMilestoneId.value = m ? m._id : "";
  showMilestoneModal.value = false;
};
const selectCategory = (id) => {
  selectedCategory.value = id;
};
const onDateChange = (e) => {
  date.value = e.detail.value;
};

onLoad((query) => {
  if (query.id) {
    editId.value = query.id;
    const item = expenseStore.expenses.find((e) => e._id === query.id);
    if (item) {
      amount.value = String(item.amount);
      selectedCategory.value = item.category;
      remark.value = item.remark || "";
      date.value = item.date;
      linkedMilestoneId.value = item.linked_milestone_id || "";
      quantity.value = item.quantity ? String(item.quantity) : "";
      clothesSize.value = item.size || "";
      formulaStage.value = item.formula_stage || "";
      diaperSize.value = item.diaper_size || "";
      uni.setNavigationBarTitle({ title: "编辑支出" });
    }
  }
});

const SPEC_CONFIG = {
  food: { field: 'formula_stage', label: '奶粉', unit: '' },
  diaper: { field: 'diaper_size', label: '尿不湿', unit: '码' },
  clothes: { field: 'size', label: '衣服', unit: '码' },
};

const checkSpecChange = async (newExpense) => {
  console.log('[checkSpecChange] called, newExpense:', newExpense);
  if (!newExpense) return false;
  const cat = newExpense.category;
  const config = SPEC_CONFIG[cat];
  console.log('[checkSpecChange] cat:', cat, 'config:', config);
  if (!config) return false;

  const currentSpec = newExpense[config.field];
  console.log('[checkSpecChange] field:', config.field, 'currentSpec:', currentSpec);
  if (!currentSpec) return false;

  // 找同分类、同宝宝、日期更早或相同的最近一条有规格值的记录
  const prev = expenseStore.currentBabyExpenses
    .filter(e =>
      e._id !== newExpense._id &&
      e.category === cat &&
      e[config.field] &&
      e.date <= newExpense.date
    )
    .sort((a, b) => b.date.localeCompare(a.date))[0];

  console.log('[checkSpecChange]', { cat, currentSpec, prev: prev ? { id: prev._id, spec: prev[config.field] } : null });

  if (!prev) return false; // 首次记录不触发
  if (prev[config.field] === currentSpec) return false;

  const oldSpec = prev[config.field];
  const title = cat === 'food'
    ? `奶粉升级到${currentSpec}`
    : `${config.label}换到${currentSpec}${config.unit}`;
  const content = cat === 'food'
    ? `从${oldSpec}升级到${currentSpec}`
    : `从${oldSpec}${config.unit}换到${currentSpec}${config.unit}`;

  try {
    const milestone = await milestoneStore.addMilestone({
      type: 'moment',
      title,
      content,
      date: newExpense.date,
      linked_expense_ids: [newExpense._id],
    });
    // 双向关联
    if (milestone && milestone._id) {
      await expenseStore.updateExpense(newExpense._id, {
        linked_milestone_id: milestone._id,
      });
    }
    return true;
  } catch (e) {
    console.error('auto milestone failed:', e);
    return false;
  }
};

const submit = async () => {
  if (submitting.value) return;
  if (!amount.value || !selectedCategory.value) {
    uni.showToast({ title: "请填写完整信息", icon: "none" });
    return;
  }
  submitting.value = true;
  uni.showLoading({ title: "保存中..." });
  try {
    const data = {
      amount: parseFloat(amount.value),
      category: selectedCategory.value,
      remark: remark.value,
      date: date.value,
      linked_milestone_id: linkedMilestoneId.value || undefined,
    };
    // 附加数量/尺码/段数
    if (['food', 'diaper'].includes(selectedCategory.value) && quantity.value) {
      data.quantity = parseInt(quantity.value);
      data.quantity_unit = CATEGORY_UNITS[selectedCategory.value];
    }
    if (selectedCategory.value === 'food' && formulaStage.value) {
      data.formula_stage = formulaStage.value;
    }
    if (selectedCategory.value === 'diaper' && diaperSize.value) {
      data.diaper_size = diaperSize.value;
    }
    if (selectedCategory.value === 'clothes' && clothesSize.value) {
      data.size = clothesSize.value;
    }
    let milestoneCreated = false;
    if (isEdit.value) {
      await expenseStore.updateExpense(editId.value, data);
      // 双向关联：更新里程碑的 linked_expense_ids
      if (linkedMilestoneId.value) {
        const m = milestoneStore.currentBabyMilestones.find(x => x._id === linkedMilestoneId.value);
        if (m) {
          const ids = m.linked_expense_ids || [];
          if (!ids.includes(editId.value)) {
            await milestoneStore.updateMilestone(m._id, {
              linked_expense_ids: [...ids, editId.value],
            });
          }
        }
      }
      const updatedExpense = expenseStore.expenses.find(e => e._id === editId.value);
      milestoneCreated = await checkSpecChange(updatedExpense || { ...data, _id: editId.value });
      uni.showToast({
        title: milestoneCreated ? '更新成功，已记录成长里程碑 🎉' : '更新成功',
        icon: milestoneCreated ? 'none' : 'success',
        duration: milestoneCreated ? 2500 : 1500,
      });
    } else {
      const newExpense = await expenseStore.addExpense(data);
      console.log('[submit] addExpense returned:', newExpense);
      if (linkedMilestoneId.value) {
        const m = milestoneStore.currentBabyMilestones.find(
          (x) => x._id === linkedMilestoneId.value,
        );
        if (m) {
          const ids = m.linked_expense_ids || [];
          if (newExpense)
            await milestoneStore.updateMilestone(m._id, {
              linked_expense_ids: [...ids, newExpense._id],
            });
        }
      }
      milestoneCreated = await checkSpecChange(newExpense);
      uni.showToast({
        title: milestoneCreated ? '记账成功，已记录成长里程碑 🎉' : '记账成功',
        icon: milestoneCreated ? 'none' : 'success',
        duration: milestoneCreated ? 2500 : 1500,
      });
    }
    setTimeout(() => uni.navigateBack(), milestoneCreated ? 2500 : 1500);
  } catch (e) {
    console.error('[submit] error:', e);
    uni.showToast({ title: "保存失败", icon: "none" });
  } finally {
    uni.hideLoading();
    submitting.value = false;
  }
};

const deleteRecord = () => {
  uni.showModal({
    title: "确认删除",
    content: "确定要删除这笔支出记录吗？",
    confirmColor: "#FF4D4F",
    success: async (res) => {
      if (res.confirm) {
        uni.showLoading({ title: "删除中..." });
        try {
          await expenseStore.deleteExpense(editId.value);
          uni.showToast({ title: "已删除", icon: "success" });
          setTimeout(() => uni.navigateBack(), 1500);
        } catch (e) {
          uni.showToast({ title: "删除失败", icon: "none" });
        } finally {
          uni.hideLoading();
        }
      }
    },
  });
};
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: linear-gradient(180deg, #fdf2f8 0%, #fbe8f0 40%, #fde8ef 100%);
  padding: 20rpx 28rpx;
  padding-bottom: 120rpx;
}

/* --- Amount Card --- */
.amount-card {
  position: relative;
  border-radius: 24rpx;
  overflow: hidden;
  margin-bottom: 24rpx;
}
.amount-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%);
}
.amount-content {
  position: relative;
  padding: 48rpx 36rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.amount-prefix {
  font-size: 48rpx;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.7);
  margin-right: 8rpx;
}
.amount-input {
  font-size: 72rpx;
  font-weight: 800;
  color: #fff;
  text-align: center;
  flex: 1;
}

/* --- Form Card --- */
.form-card {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  border-radius: 24rpx;
  padding: 24rpx 28rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 20rpx rgba(244, 114, 182, 0.06);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
}
.card-title {
  font-size: 26rpx;
  color: #6b7280;
  font-weight: 600;
  margin-bottom: 16rpx;
  display: block;
}

/* --- Category Grid --- */
.category-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16rpx;
}
.category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  padding: 12rpx 0;
  border-radius: 16rpx;
  transition: all 200ms;
  &.active .category-name {
    color: #E11D48;
    font-weight: 600;
  }
}
.cat-icon-wrap {
  width: 64rpx;
  height: 64rpx;
  border-radius: 18rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 200ms;
}
.category-svg {
  width: 32rpx;
  height: 32rpx;
}
.category-name {
  font-size: 24rpx;
  color: #6b7280;
}

/* --- Form Rows --- */
.form-row {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
}
.form-divider {
  height: 1rpx;
  background: rgba(244, 114, 182, 0.06);
}
.form-label {
  font-size: 28rpx;
  color: #374151;
  font-weight: 500;
  width: 140rpx;
  flex-shrink: 0;
}
.form-input {
  flex: 1;
  font-size: 28rpx;
  color: #1f2937;
  height: 60rpx;
  &.picker {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
}
.picker-arrow {
  width: 20rpx;
  height: 20rpx;
  opacity: 0.3;
}
.link-text {
  color: #FFA5C0;
  font-weight: 500;
}
.link-placeholder {
  color: #d1d5db;
}

/* --- Quantity / Size --- */
.quantity-input-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12rpx;
}
.quantity-input {
  flex: 1;
}
.quantity-unit {
  font-size: 26rpx;
  color: #9ca3af;
  font-weight: 600;
  white-space: nowrap;
}

/* --- Chip Row --- */
.chip-row {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}
.chip {
  padding: 8rpx 24rpx;
  border-radius: 24rpx;
  background: rgba(248, 250, 252, 0.8);
  border: 1rpx solid rgba(244, 114, 182, 0.12);
  font-size: 26rpx;
  color: #6b7280;
  transition: all 200ms;
  text { color: inherit; }
  &.active {
    background: rgba(255, 107, 157, 0.12);
    border-color: #FF6B9D;
    color: #E11D48;
    font-weight: 600;
  }
}

/* --- Modal --- */
.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: flex-end;
  z-index: 999;
}
.modal-sheet {
  width: 100%;
  max-height: 70vh;
  background: #fff;
  border-radius: 28rpx 28rpx 0 0;
  padding: 16rpx 32rpx 48rpx;
}
.sheet-handle {
  width: 48rpx;
  height: 6rpx;
  background: #e5e7eb;
  border-radius: 3rpx;
  margin: 0 auto 20rpx;
}
.sheet-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 20rpx;
  display: block;
  text-align: center;
}
.sheet-scroll {
  max-height: 50vh;
}
.sheet-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 16rpx;
  border-bottom: 1rpx solid #f5f5f5;
  font-size: 28rpx;
  color: #374151;
  &.active {
    color: #FFA5C0;
    background: rgba(244, 114, 182, 0.06);
    border-radius: 12rpx;
  }
}
.sheet-item-title {
  flex: 1;
}
.sheet-item-date {
  font-size: 24rpx;
  color: #9ca3af;
}
.sheet-empty {
  padding: 40rpx 16rpx;
  text-align: center;
  text { font-size: 26rpx; color: #d1d5db; }
}

/* --- Buttons --- */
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
.delete-btn {
  border-radius: 20rpx;
  padding: 28rpx;
  text-align: center;
  color: #E11D48;
  font-size: 28rpx;
  margin-top: 16rpx;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  border: 1rpx solid rgba(225, 29, 72, 0.1);
}
.delete-icon {
  width: 28rpx;
  height: 28rpx;
}

/* --- Smart Recognition Section --- */
.smart-section {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  border-radius: 24rpx;
  padding: 24rpx 28rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 20rpx rgba(244, 114, 182, 0.06);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
}
.smart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.smart-title-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}
.smart-icon {
  width: 32rpx;
  height: 32rpx;
}
.smart-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #374151;
}
.smart-arrow {
  width: 28rpx;
  height: 28rpx;
  opacity: 0.4;
  transition: transform 0.25s;
  &.expanded {
    transform: rotate(90deg);
  }
}
.smart-hint {
  font-size: 24rpx;
  color: #9ca3af;
  margin-top: 8rpx;
  display: block;
}
.smart-body {
  margin-top: 20rpx;
}
.smart-textarea {
  width: 100%;
  height: 240rpx;
  background: rgba(248, 250, 252, 0.8);
  border-radius: 16rpx;
  padding: 20rpx;
  font-size: 26rpx;
  color: #374151;
  line-height: 1.6;
  box-sizing: border-box;
  border: 1rpx solid rgba(244, 114, 182, 0.1);
}
.smart-btn-row {
  display: flex;
  gap: 16rpx;
  margin-top: 20rpx;
}
.smart-btn {
  flex: 1;
  padding: 20rpx 0;
  border-radius: 16rpx;
  text-align: center;
  font-size: 26rpx;
  font-weight: 700;
  text { color: inherit; }
}
.smart-btn-clear {
  background: #F3F4F6;
  color: #6B7280;
}
.smart-btn-paste {
  background: #EFF6FF;
  color: #3B82F6;
}
.smart-btn-parse {
  flex: 2;
  background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%);
  color: #fff;
  box-shadow: 0 4rpx 16rpx rgba(244, 114, 182, 0.2);
}
</style>
