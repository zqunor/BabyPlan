<template>
  <view class="page">
    <!-- Header: Horizontal Baby Card -->
    <view v-if="currentBaby" class="header-card" @click="selectBaby">
      <view class="header-left">
        <view class="avatar-wrap">
          <image
            v-if="currentBaby?.avatar"
            :src="currentBaby.avatar"
            class="avatar-img"
          />
          <view
            v-else
            class="avatar-placeholder"
            :class="{ girl: currentBaby?.gender === 0 }"
          >
            <image
              :src="
                currentBaby?.gender === 0
                  ? '/static/icons/baby-girl.svg'
                  : '/static/icons/baby-boy.svg'
              "
              class="avatar-svg"
            />
          </view>
        </view>
        <view class="header-info">
          <view class="name-row">
            <text class="name-text">{{ currentBaby.name }}</text>
            <text v-if="isDemo" class="demo-badge">示例</text>
          </view>
          <text class="age-text">{{ babyAge || "记录美好成长瞬间" }}</text>
        </view>
      </view>
      <view class="header-right">
        <image src="/static/icons/edit.svg" class="edit-icon" />
      </view>
    </view>

    <!-- Empty: No Baby -->
    <view v-else class="no-baby-card" @click="goAddBaby">
      <image src="/static/icons/baby.svg" class="no-baby-icon" />
      <view class="no-baby-info">
        <text class="no-baby-title">还没有添加宝宝</text>
        <text class="no-baby-desc">添加宝宝后即可开始记录成长点滴</text>
      </view>
      <view class="no-baby-cta">
        <image src="/static/icons/plus.svg" class="cta-icon" />
        <text>添加宝宝</text>
      </view>
    </view>

    <!-- Quick Actions -->
    <view class="quick-actions">
      <view class="quick-item" @click="addExpense">
        <view class="quick-icon-wrap rose">
          <image src="/static/icons/wallet.svg" class="quick-icon" />
        </view>
        <text class="quick-label">记账</text>
      </view>
      <view class="quick-item" @click="addMilestone">
        <view class="quick-icon-wrap orange">
          <image src="/static/icons/growth.svg" class="quick-icon" />
        </view>
        <text class="quick-label">成长</text>
      </view>
      <view class="quick-item" @click="goVaccineTimeline">
        <view class="quick-icon-wrap green">
          <image src="/static/icons/vaccine.svg" class="quick-icon" />
        </view>
        <text class="quick-label">疫苗</text>
      </view>
      <view class="quick-item" @click="goPiggyBank">
        <view class="quick-icon-wrap teal">
          <image src="/static/icons/money.svg" class="quick-icon" />
        </view>
        <text class="quick-label">小金库</text>
      </view>
    </view>

    <!-- Finance Cards -->
    <view class="finance-row">
      <view class="finance-card expense-theme" @click="goExpenseList">
        <view class="finance-inner">
          <view class="finance-header">
            <view class="finance-tag">
              <image src="/static/icons/wallet.svg" class="tag-icon" />
            </view>
            <text class="tag-label">本月支出</text>
          </view>
          <view class="finance-amount">
            <text class="currency expense-color">¥</text>
            <text class="amount-value expense-color">{{ formatAmount(expenseStore.monthTotal) }}</text>
          </view>
          <view class="finance-footer">
            <text>查看账单</text>
            <image src="/static/icons/arrow-right.svg" class="footer-arrow" />
          </view>
        </view>
      </view>

      <view class="finance-card piggy-theme" @click="goPiggyBank">
        <view class="finance-inner">
          <view class="finance-header">
            <view class="finance-tag">
              <image src="/static/icons/money.svg" class="tag-icon" />
            </view>
            <text class="tag-label">小金库</text>
          </view>
          <view class="finance-amount">
            <text class="currency piggy-color">¥</text>
            <text class="amount-value piggy-color">{{ formatAmount(piggyBankStore.balance) }}</text>
          </view>
          <view class="finance-footer">
            <text>查看明细</text>
            <image src="/static/icons/arrow-right.svg" class="footer-arrow" />
          </view>
        </view>
      </view>
    </view>

    <!-- Recent History -->
    <view class="recent-section">
      <view class="section-title-row">
        <text class="title">最近记录</text>
        <view class="view-all" @click="viewAll">
          <text>查看全部</text>
          <image src="/static/icons/arrow-right.svg" class="arrow" />
        </view>
      </view>

      <view class="list-card">
        <view v-if="recentRecords.length === 0" class="empty-state">
          <image src="/static/icons/note.svg" class="empty-icon" />
          <text>暂无动态，快去记录吧</text>
        </view>
        <view
          v-for="(item, idx) in recentRecords"
          :key="item.id"
          class="history-item"
          :class="{ last: idx === recentRecords.length - 1 }"
        >
          <view class="item-left">
            <view class="icon-bg" :class="item.type">
              <image :src="item.svgIcon" class="svg" />
            </view>
            <view class="item-meta">
              <text class="item-name">{{ item.title }}</text>
              <text class="item-date">{{ item.time }}</text>
            </view>
          </view>
          <view class="item-right">
            <text class="item-price" :class="item.type">
              {{ item.type === "income" ? "+" : "-" }}¥{{
                formatAmount(item.amount)
              }}
            </text>
          </view>
        </view>
      </view>
    </view>
  </view>
  <CustomTabBar :current="0" />
</template>

<script setup>
import { computed } from "vue";
import { onShow } from "@dcloudio/uni-app";
import { useBabyStore } from "@/stores/baby";
import { useExpenseStore } from "@/stores/expense";
import { usePiggyBankStore } from "@/stores/piggyBank";
import { useMilestoneStore } from "@/stores/milestone";
import {
  calculateAge,
  formatAmount,
  EXPENSE_CATEGORIES,
  PIGGYBANK_SOURCES,
  isDemoBaby,
} from "@/utils/constants";

const babyStore = useBabyStore();
const expenseStore = useExpenseStore();
const piggyBankStore = usePiggyBankStore();
const milestoneStore = useMilestoneStore();

const isDemo = computed(() => isDemoBaby(babyStore.currentBabyId));

const currentBaby = computed(() => babyStore.currentBaby);
const babyAge = computed(() =>
  currentBaby.value ? calculateAge(currentBaby.value.birthday) : "",
);

const CATEGORY_SVG = {
  food: "/static/icons/formula.svg",
  daily: "/static/icons/daily.svg",
  diaper: "/static/icons/diaper.svg",
  medical: "/static/icons/medical.svg",
  education: "/static/icons/education.svg",
  toy: "/static/icons/toy.svg",
  clothes: "/static/icons/clothes.svg",
  other: "/static/icons/package.svg",
};

const recentRecords = computed(() => {
  const expenses = [...expenseStore.currentBabyExpenses]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5)
    .map((e) => {
    const cat = EXPENSE_CATEGORIES.find((c) => c.id === e.category);
    return {
      id: e._id,
      svgIcon: CATEGORY_SVG[e.category] || "/static/icons/package.svg",
      title: cat?.name || e.category,
      time: e.date,
      amount: e.amount,
      type: "expense",
    };
  });
  const piggy = [...piggyBankStore.currentBabyRecords]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5)
    .map((r) => {
    const src = PIGGYBANK_SOURCES.find((s) => s.id === r.source);
    return {
      id: r._id,
      svgIcon:
        src?.svgIcon ||
        (r.type === "income"
          ? "/static/icons/coin-in.svg"
          : "/static/icons/coin-out.svg"),
      title: r.title,
      time: r.date,
      amount: r.amount,
      type: r.type,
    };
  });
  return [...expenses, ...piggy]
    .sort((a, b) => new Date(b.time) - new Date(a.time))
    .slice(0, 8);
});

onShow(() => {
  expenseStore.loadExpenses();
  piggyBankStore.loadRecords();
  milestoneStore.loadMilestones();
});

const selectBaby = () => {
  if (!currentBaby.value) {
    uni.navigateTo({ url: "/pages/baby/add" });
  } else {
    uni.switchTab({ url: "/pages/baby/index" });
  }
};
const goAddBaby = () => uni.navigateTo({ url: "/pages/baby/add" });
const addExpense = () => {
  if (isDemo.value) return uni.showToast({ title: '示例数据不可修改', icon: 'none' });
  uni.navigateTo({ url: "/pages/expense/index" });
};
const addMilestone = () => {
  if (isDemo.value) return uni.showToast({ title: '示例数据不可修改', icon: 'none' });
  uni.navigateTo({ url: "/pages/milestone/add" });
};
const goExpenseList = () => uni.navigateTo({ url: "/pages/expense/list" });
const goPiggyBank = () => uni.navigateTo({ url: "/pages/piggybank/index" });
const viewAll = () => uni.navigateTo({ url: "/pages/expense/list" });
const goVaccineTimeline = () => {
  uni.$emit('switchMilestoneView', 'vaccine');
  uni.switchTab({ url: "/pages/milestone/index" });
};
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: linear-gradient(180deg, #fef7fb 0%, #fdf2f8 40%, #f9f9fb 100%);
  padding: 24rpx 32rpx;
  padding-bottom: 160rpx;
  font-family: -apple-system, "SF Pro Display", system-ui, sans-serif;
}

/* --- Header Card (Horizontal) --- */
.header-card {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(16px);
  border-radius: 28rpx;
  padding: 28rpx 32rpx;
  margin-bottom: 32rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 4rpx 20rpx rgba(244, 114, 182, 0.06);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
}
.header-left {
  display: flex;
  align-items: center;
  gap: 24rpx;
}
.avatar-wrap {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50rpx;
  overflow: hidden;
  box-shadow: 0 8rpx 24rpx rgba(236, 118, 153, 0.15);
  flex-shrink: 0;
}
.avatar-img {
  width: 100%;
  height: 100%;
}
.avatar-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #eff6ff, #dbeafe);
  display: flex;
  align-items: center;
  justify-content: center;
  &.girl {
    background: linear-gradient(135deg, #fff1f2, #fce7f3);
  }
}
.avatar-svg { width: 56rpx; height: 56rpx; }
.header-info {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}
.name-row {
  display: flex;
  align-items: center;
  gap: 8rpx;
}
.name-text {
  font-size: 36rpx;
  font-weight: 800;
  color: #111827;
  letter-spacing: -0.5rpx;
}
.demo-badge {
  font-size: 20rpx;
  font-weight: 700;
  color: #FF6B9D;
  background: rgba(255, 107, 157, 0.1);
  padding: 2rpx 12rpx;
  border-radius: 8rpx;
}
.age-text {
  font-size: 24rpx;
  color: #9ca3af;
  font-weight: 500;
}
.header-right {
  width: 64rpx;
  height: 64rpx;
  border-radius: 32rpx;
  background: rgba(236, 118, 153, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.edit-icon {
  width: 28rpx;
  height: 28rpx;
  opacity: 0.6;
}

/* --- No Baby --- */
.no-baby-card {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  border-radius: 28rpx;
  padding: 40rpx 32rpx;
  margin-bottom: 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24rpx;
  box-shadow: 0 4rpx 20rpx rgba(244, 114, 182, 0.06);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
}
.no-baby-icon { width: 100rpx; height: 100rpx; opacity: 0.5; }
.no-baby-info { text-align: center; display: flex; flex-direction: column; gap: 8rpx; }
.no-baby-title { font-size: 32rpx; font-weight: 700; color: #6b7280; }
.no-baby-desc { font-size: 26rpx; color: #9ca3af; }
.no-baby-cta {
  display: flex; align-items: center; gap: 8rpx;
  background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%);
  color: #fff; font-size: 28rpx; font-weight: 700;
  padding: 20rpx 44rpx; border-radius: 40rpx;
  box-shadow: 0 8rpx 24rpx rgba(244, 114, 182, 0.25);
  margin-top: 8rpx;
  text { color: #fff; }
}
.cta-icon { width: 24rpx; height: 24rpx; filter: brightness(0) invert(1); }

/* --- Quick Actions Grid --- */
.quick-actions {
  display: flex;
  justify-content: space-between;
  margin-bottom: 32rpx;
  padding: 0 8rpx;
}
.quick-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
  &:active .quick-icon-wrap { transform: scale(0.92); }
}
.quick-icon-wrap {
  width: 96rpx;
  height: 96rpx;
  border-radius: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.15s ease;
  &.rose { background: rgba(255, 107, 157, 0.1); }
  &.orange { background: rgba(249, 115, 22, 0.1); }
  &.green { background: rgba(34, 197, 94, 0.1); }
  &.teal { background: rgba(5, 150, 105, 0.1); }
}
.quick-icon { width: 40rpx; height: 40rpx; }
.quick-label { font-size: 24rpx; font-weight: 600; color: #374151; }

/* --- Finance Cards --- */
.finance-row {
  display: flex;
  gap: 20rpx;
  margin-bottom: 40rpx;
}
.finance-card {
  flex: 1;
  transition: transform 0.15s cubic-bezier(0.25, 1, 0.5, 1);
  &:active { transform: scale(0.96); }
}
.finance-inner {
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(20px);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
  border-radius: 32rpx;
  padding: 28rpx;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 200rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.02);
}
.finance-header {
  display: flex;
  align-items: center;
  gap: 10rpx;
  margin-bottom: 12rpx;
}
.finance-tag {
  width: 40rpx;
  height: 40rpx;
  border-radius: 12rpx;
  background: rgba(236, 118, 153, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
}
.piggy-theme .finance-tag { background: rgba(5, 150, 105, 0.08); }
.tag-icon { width: 20rpx; height: 20rpx; opacity: 0.7; }
.tag-label { font-size: 24rpx; color: #6b7280; font-weight: 600; }
.finance-amount {
  display: flex;
  align-items: baseline;
  gap: 4rpx;
  flex: 1;
  padding: 4rpx 0;
}
.currency { font-size: 24rpx; font-weight: 600; }
.amount-value { font-size: 38rpx; font-weight: 700; letter-spacing: -1rpx; }
.expense-color { color: #ec7699; }
.piggy-color { color: #059669; }
.finance-footer {
  display: flex;
  align-items: center;
  gap: 6rpx;
  margin-top: 8rpx;
  text { font-size: 22rpx; color: #b0b5bf; font-weight: 500; }
  .footer-arrow { width: 16rpx; height: 16rpx; opacity: 0.25; }
}

/* --- Recent Section --- */
.recent-section {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}
.section-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 8rpx;
  .title { font-size: 34rpx; font-weight: 800; color: #111827; }
  .view-all {
    display: flex; align-items: center; gap: 6rpx;
    text { font-size: 24rpx; color: #9ca3af; font-weight: 600; }
    .arrow { width: 22rpx; height: 22rpx; opacity: 0.3; }
  }
}
.list-card {
  background: rgba(255, 255, 255, 0.65);
  backdrop-filter: blur(20px);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
  border-radius: 32rpx;
  padding: 8rpx 28rpx;
}
.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 28rpx 0;
  border-bottom: 2rpx solid rgba(0, 0, 0, 0.02);
  &.last { border-bottom: none; }
}
.item-left { display: flex; align-items: center; gap: 20rpx; }
.icon-bg {
  width: 76rpx; height: 76rpx; border-radius: 22rpx;
  display: flex; align-items: center; justify-content: center;
  &.expense { background: #fff1f2; }
  &.income { background: #ecfdf5; }
}
.svg { width: 36rpx; height: 36rpx; }
.item-meta { display: flex; flex-direction: column; gap: 4rpx; }
.item-name { font-size: 28rpx; font-weight: 700; color: #1f2937; }
.item-date { font-size: 23rpx; font-weight: 500; color: #9ca3af; }
.item-price {
  font-size: 30rpx; font-weight: 800; color: #1f2937;
  &.expense { color: #ec7699; }
  &.income { color: #059669; }
}
.empty-state {
  display: flex; flex-direction: column; align-items: center;
  padding: 80rpx 0; gap: 20rpx;
  text { font-size: 26rpx; color: #9ca3af; font-weight: 500; }
  .empty-icon { width: 80rpx; height: 80rpx; opacity: 0.15; }
}
</style>
