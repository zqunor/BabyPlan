<template>
  <view class="page">
    <view class="period-switch">
      <view class="switch-track">
        <view
          v-for="p in periods"
          :key="p.id"
          class="switch-btn"
          :class="{ active: period === p.id }"
          @click="switchPeriod(p.id)"
        >
          <text>{{ p.name }}</text>
        </view>
      </view>
    </view>

    <view class="period-nav">
      <view class="nav-btn" @click="changeOffset(-1)"><text>‹</text></view>
      <text class="nav-label">{{ dateRange.label }}</text>
      <view class="nav-btn" @click="changeOffset(1)"><text>›</text></view>
    </view>

    <view class="total-card">
      <view class="total-bg"></view>
      <view class="total-content">
        <text class="total-label">合计支出</text>
        <text class="total-amount">¥{{ formatAmount(totalAmount) }}</text>
      </view>
    </view>

    <!-- 分类筛选 -->
    <scroll-view scroll-x class="cat-filter-scroll" :show-scrollbar="false">
      <view class="cat-row">
        <view
          class="cat-chip no-icon"
          :class="[
            { active: !sortMode && activeCategory === '' },
          ]"
          @tap="onChipTap({ id: '' })"
          @longpress="onChipLongPress"
        >
          <text class="chip-text">全部</text>
        </view>
        <view
          v-for="cat in catFilters"
          :key="cat.id"
          class="cat-chip"
          :class="[
            { active: !sortMode && activeCategory === cat.id },
            { 'sort-mode': sortMode },
            { 'sort-picked': sortMode && swapTarget === cat.id },
          ]"
          @tap="onChipTap(cat)"
          @longpress="onChipLongPress"
        >
          <view class="chip-icon-box">
            <image :src="cat.svgIcon" class="chip-icon" />
          </view>
          <text class="chip-text">{{ cat.name }}</text>
        </view>
        <view v-if="sortMode" class="cat-chip done-chip no-icon" @tap="finishSort">
          <text class="chip-text">完成</text>
        </view>
      </view>
      <view v-if="sortMode" class="sort-hint">
        <text>点击两个标签交换位置</text>
      </view>
    </scroll-view>

    <view class="list-card">
      <view v-if="filteredExpenses.length === 0" class="empty-state">
        <image src="/static/icons/wallet.svg" class="empty-img" />
        <text class="empty-title">暂无支出记录</text>
      </view>
      <view
        v-for="item in filteredExpenses"
        :key="item._id"
        class="expense-row"
        @click="editExpense(item._id)"
      >
        <view
          class="expense-icon"
          :style="{ background: getCategoryColor(item.category) + '15' }"
        >
          <image :src="getCategorySvg(item.category)" class="expense-svg" />
        </view>
        <view class="expense-info">
          <text class="expense-title">{{
            getCategoryName(item.category)
          }}</text>
          <text class="expense-date">{{ item.date }}</text>
          <text v-if="item.remark" class="expense-remark">{{
            item.remark
          }}</text>
          <view v-if="getLinkedMilestone(item)" class="linked-tag">
            <image src="/static/icons/link.svg" class="link-icon" />
            <text>{{ getLinkedMilestone(item).title }}</text>
          </view>
        </view>
        <text class="expense-amount">-¥{{ formatAmount(item.amount) }}</text>
        <view v-if="!isDemo" class="row-actions">
          <view class="act-btn act-danger" @click.stop="confirmDelete(item)"
            ><image src="/static/icons/trash.svg" class="act-icon"
          /></view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from "vue";
import { onShow, onLoad } from "@dcloudio/uni-app";
import { useExpenseStore } from "@/stores/expense";
import { useMilestoneStore } from "@/stores/milestone";
import { useBabyStore } from "@/stores/baby";
import {
  EXPENSE_CATEGORIES,
  formatAmount,
  getDateRange,
  isDemoBaby,
} from "@/utils/constants";

const expenseStore = useExpenseStore();
const milestoneStore = useMilestoneStore();
const babyStore = useBabyStore();

const isDemo = computed(() => isDemoBaby(babyStore.currentBabyId));

const periods = [
  { id: "day", name: "日" },
  { id: "week", name: "周" },
  { id: "month", name: "月" },
  { id: "year", name: "年" },
];
const period = ref("month");
const offset = ref(0);
const activeCategory = ref("");
const fixedRange = ref(null);

// --- 分类 tab 排序 ---
const CAT_SORT_KEY = 'expense_cat_filter_order';
const loadCatOrder = () => {
  try {
    const saved = uni.getStorageSync(CAT_SORT_KEY);
    if (saved) {
      const ids = JSON.parse(saved);
      const map = {};
      EXPENSE_CATEGORIES.forEach(c => map[c.id] = c);
      const ordered = ids.filter(id => map[id]).map(id => map[id]);
      EXPENSE_CATEGORIES.forEach(c => { if (!ids.includes(c.id)) ordered.push(c); });
      return ordered;
    }
  } catch (e) {}
  return [...EXPENSE_CATEGORIES];
};
const catOrder = ref(loadCatOrder());
const catFilters = computed(() => catOrder.value);

const sortMode = ref(false);
const swapTarget = ref(null);

const onChipLongPress = () => {
  if (!sortMode.value) {
    sortMode.value = true;
    swapTarget.value = null;
    uni.vibrateShort({ type: 'light' }).catch(() => {});
  }
};

const onChipTap = (t) => {
  if (!sortMode.value) {
    activeCategory.value = t.id;
    return;
  }
  if (t.id === '') return;
  if (!swapTarget.value) {
    swapTarget.value = t.id;
  } else {
    if (swapTarget.value === t.id) {
      swapTarget.value = null;
      return;
    }
    const arr = [...catOrder.value];
    const i = arr.findIndex(x => x.id === swapTarget.value);
    const j = arr.findIndex(x => x.id === t.id);
    if (i !== -1 && j !== -1) {
      [arr[i], arr[j]] = [arr[j], arr[i]];
      catOrder.value = arr;
    }
    swapTarget.value = null;
  }
};

const finishSort = () => {
  sortMode.value = false;
  swapTarget.value = null;
  uni.setStorageSync(CAT_SORT_KEY, JSON.stringify(catOrder.value.map(c => c.id)));
};

const dateRange = computed(
  () => fixedRange.value || getDateRange(period.value, offset.value),
);

const filteredExpenses = computed(() => {
  const { start, end } = dateRange.value;
  let list = expenseStore.currentBabyExpenses.filter(
    (e) => e.date >= start && e.date <= end,
  );
  if (activeCategory.value)
    list = list.filter((e) => e.category === activeCategory.value);
  return list.sort((a, b) => new Date(b.date) - new Date(a.date));
});

onLoad((query) => {
  if (query && query.category) activeCategory.value = query.category;
  if (query && query.start && query.end)
    fixedRange.value = {
      start: query.start,
      end: query.end,
      label: `${query.start} ~ ${query.end}`,
    };
});

const totalAmount = computed(() =>
  filteredExpenses.value.reduce((s, e) => s + e.amount, 0),
);
const getCategorySvg = (id) =>
  EXPENSE_CATEGORIES.find((c) => c.id === id)?.svgIcon ||
  "/static/icons/package.svg";
const getCategoryName = (id) =>
  EXPENSE_CATEGORIES.find((c) => c.id === id)?.name || id;
const getCategoryColor = (id) =>
  EXPENSE_CATEGORIES.find((c) => c.id === id)?.color || "#8C8C8C";
const getLinkedMilestone = (item) => {
  if (!item.linked_milestone_id) return null;
  return milestoneStore.currentBabyMilestones.find(
    (m) => m._id === item.linked_milestone_id,
  );
};
const switchPeriod = (p) => {
  period.value = p;
  offset.value = 0;
};
const changeOffset = (dir) => {
  offset.value += dir;
};
const editExpense = (id) => {
  uni.navigateTo({ url: `/pages/expense/index?id=${id}` });
};
const confirmDelete = (item) => {
  uni.showModal({
    title: "确认删除",
    content: "确定要删除这笔支出记录吗？",
    confirmColor: "#FF4D4F",
    success: async (res) => {
      if (res.confirm) {
        uni.showLoading({ title: "删除中..." });
        try {
          await expenseStore.deleteExpense(item._id);
          uni.showToast({ title: "已删除", icon: "success" });
        } catch (e) {
          uni.showToast({ title: "删除失败", icon: "none" });
        } finally {
          uni.hideLoading();
        }
      }
    },
  });
};
onShow(() => {
  expenseStore.loadExpenses();
});
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: linear-gradient(180deg, #fdf2f8 0%, #fbe8f0 40%, #fde8ef 100%);
  padding: 20rpx 28rpx;
  padding-bottom: 120rpx;
}

/* --- Period Switch --- */
.period-switch {
  margin-bottom: 20rpx;
}
.switch-track {
  display: flex;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 20rpx;
  padding: 6rpx;
  backdrop-filter: blur(8px);
}
.switch-btn {
  flex: 1;
  text-align: center;
  padding: 14rpx 0;
  font-size: 26rpx;
  font-weight: 600;
  color: #9ca3af;
  border-radius: 16rpx;
  transition: all 200ms;
  &.active {
    background: linear-gradient(135deg, #FF6B9D, #FFA5C0);
    color: #fff;
    box-shadow: 0 4rpx 12rpx rgba(244, 114, 182, 0.3);
  }
}
.period-nav {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20rpx;
  gap: 24rpx;
}
.nav-btn {
  width: 52rpx;
  height: 52rpx;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(8px);
  border-radius: 26rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  color: #6b7280;
}
.nav-label {
  font-size: 28rpx;
  color: #374151;
  font-weight: 600;
}

/* --- Total Card --- */
.total-card {
  position: relative;
  border-radius: 20rpx;
  overflow: hidden;
  margin-bottom: 20rpx;
}
.total-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%);
}
.total-content {
  position: relative;
  padding: 28rpx 32rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.total-label {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.8);
}
.total-amount {
  font-size: 44rpx;
  font-weight: 800;
  color: #fff;
}

/* --- Category Filter --- */
.cat-filter-scroll {
  margin-bottom: 20rpx;
  white-space: nowrap;
}
.cat-row {
  display: inline-flex;
  gap: 14rpx;
  padding: 4rpx 0;
}
.cat-chip {
  display: inline-flex;
  align-items: center;
  gap: 10rpx;
  padding: 8rpx 24rpx 8rpx 8rpx;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 40rpx;
  white-space: nowrap;
  border: 2rpx solid rgba(0, 0, 0, 0.04);
  transition: all 0.25s;
  &.no-icon { padding: 8rpx 24rpx; }
  &.active {
    background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%);
    border-color: transparent;
    box-shadow: 0 4rpx 16rpx rgba(255, 107, 157, 0.3);
    .chip-icon-box { background: rgba(255, 255, 255, 0.3); }
    .chip-icon { filter: brightness(0) invert(1); }
    .chip-text { color: #FFF; }
  }
}
.chip-icon-box {
  width: 48rpx; height: 48rpx; border-radius: 50%;
  background: #FDF2F8;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  transition: background 0.25s;
}
.chip-icon { width: 26rpx; height: 26rpx; }
.chip-text { font-size: 24rpx; color: #4B5563; font-weight: 500; white-space: nowrap; transition: color 0.25s; }

/* 排序模式 */
.cat-chip.sort-mode {
  border: 2rpx dashed #FFB0CC; background: #FFF5F8;
  animation: sortWiggle 0.4s ease-in-out infinite alternate;
}
.cat-chip.sort-picked {
  border: 2rpx solid #FF6B9D; background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%);
  animation: none;
  .chip-icon-box { background: rgba(255, 255, 255, 0.3); }
  .chip-icon { filter: brightness(0) invert(1); }
  .chip-text { color: #FFF; }
}
.done-chip {
  padding: 8rpx 24rpx !important;
  background: #FFF !important; border: 2rpx solid #FF6B9D !important;
  .chip-text { color: #FF6B9D !important; font-weight: 600; }
}
.sort-hint {
  margin-top: 12rpx;
  text { font-size: 22rpx; color: #9CA3AF; }
}
@keyframes sortWiggle {
  0% { transform: translateY(0); }
  100% { transform: translateY(-4rpx); }
}

/* --- List Card --- */
.list-card {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  border-radius: 24rpx;
  padding: 20rpx 24rpx;
  box-shadow: 0 4rpx 20rpx rgba(244, 114, 182, 0.06);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
}
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60rpx 0;
}
.empty-img {
  width: 64rpx;
  height: 64rpx;
  opacity: 0.3;
  margin-bottom: 16rpx;
}
.empty-title {
  font-size: 28rpx;
  color: #9ca3af;
}

/* --- Expense Row --- */
.expense-row {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1rpx solid rgba(244, 114, 182, 0.06);
  &:last-child {
    border-bottom: none;
  }
}
.expense-icon {
  width: 56rpx;
  height: 56rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16rpx;
  flex-shrink: 0;
}
.expense-svg {
  width: 28rpx;
  height: 28rpx;
}
.expense-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2rpx;
  min-width: 0;
}
.expense-title {
  font-size: 28rpx;
  color: #1f2937;
  font-weight: 500;
}
.expense-date {
  font-size: 22rpx;
  color: #9ca3af;
}
.expense-remark {
  font-size: 22rpx;
  color: #9ca3af;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.linked-tag {
  font-size: 22rpx;
  color: #FFA5C0;
  display: flex;
  align-items: center;
}
.link-icon {
  width: 20rpx;
  height: 20rpx;
  margin-right: 4rpx;
}
.expense-amount {
  font-size: 30rpx;
  font-weight: 700;
  color: #E11D48;
  flex-shrink: 0;
  margin-left: 8rpx;
}
.row-actions {
  display: flex;
  gap: 6rpx;
  margin-left: 8rpx;
  flex-shrink: 0;
}
.act-btn {
  width: 48rpx;
  height: 48rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(243, 244, 246, 0.8);
  &.act-danger {
    background: rgba(254, 242, 242, 0.8);
  }
}
.act-icon {
  width: 24rpx;
  height: 24rpx;
}
</style>
