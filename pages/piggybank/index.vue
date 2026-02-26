<template>
  <view class="page">
    <!-- 余额卡片 -->
    <view class="balance-card">
      <view class="balance-bg"></view>
      <view class="balance-content">
        <text class="balance-label">小金库余额</text>
        <text class="balance-amount"
          >¥{{ formatAmount(piggyBankStore.balance) }}</text
        >
        <view class="balance-stats">
          <view class="stat-pill">
            <text class="stat-pill-label">总收入</text>
            <text class="stat-pill-val income"
              >¥{{ formatAmount(totalIncome) }}</text
            >
          </view>
          <view class="stat-divider"></view>
          <view class="stat-pill">
            <text class="stat-pill-label">总支出</text>
            <text class="stat-pill-val expense"
              >¥{{ formatAmount(totalExpense) }}</text
            >
          </view>
        </view>
      </view>
      <view v-if="!isDemo" class="balance-actions">
        <view class="action-pill income-pill" @click="goAdd('income')">
          <image src="/static/icons/coin-in.svg" class="action-pill-icon" />
          <text>收入</text>
        </view>
        <view class="action-pill expense-pill" @click="goAdd('expense')">
          <image src="/static/icons/coin-out.svg" class="action-pill-icon" />
          <text>支出</text>
        </view>
      </view>
    </view>

    <!-- 视图切换 -->
    <view class="view-switch">
      <view class="switch-track">
        <view
          class="switch-indicator"
          :class="{ right: viewMode === 'event' }"
        ></view>
        <view class="switch-btn" @click="viewMode = 'timeline'"
          ><text>时间线</text></view
        >
        <view class="switch-btn" @click="viewMode = 'event'"
          ><text>按事件</text></view
        >
      </view>
    </view>

    <!-- 时间线视图 -->
    <view v-if="viewMode === 'timeline'" class="card">
      <view
        v-if="piggyBankStore.currentBabyRecords.length === 0"
        class="empty-state"
      >
        <image src="/static/icons/money.svg" class="empty-img" />
        <text class="empty-title">还没有记录</text>
        <text class="empty-desc">记录宝宝的每一笔收支</text>
      </view>
      <view
        v-for="item in piggyBankStore.currentBabyRecords"
        :key="item._id"
        class="record-row"
      >
        <view
          class="record-icon"
          :style="{ background: getSourceColor(item.source) + '18' }"
        >
          <image :src="getSourceIcon(item.source)" class="record-icon-img" />
        </view>
        <view class="record-body">
          <text class="record-title">{{ item.title }}</text>
          <view class="record-meta">
            <text class="record-date">{{ item.date }}</text>
            <text v-if="item.remark" class="record-remark"
              >· {{ item.remark }}</text
            >
          </view>
        </view>
        <text class="record-amount" :class="item.type">
          {{ item.type === "income" ? "+" : "-" }}¥{{
            formatAmount(item.amount)
          }}
        </text>
        <view v-if="!isDemo" class="row-actions">
          <view class="act-btn" @click="editRecord(item._id)"
            ><image src="/static/icons/edit.svg" class="act-icon"
          /></view>
          <view class="act-btn act-danger" @click="confirmDelete(item)"
            ><image src="/static/icons/trash.svg" class="act-icon"
          /></view>
        </view>
      </view>
    </view>

    <!-- 事件视图 -->
    <view v-else class="event-view">
      <view v-if="eventGroups.length === 0" class="card empty-state">
        <image src="/static/icons/party.svg" class="empty-img" />
        <text class="empty-title">暂无事件记录</text>
        <text class="empty-desc">添加记录时选择事件分类</text>
      </view>
      <view v-for="group in eventGroups" :key="group.event" class="event-card">
        <view class="event-header">
          <view
            class="event-badge"
            :style="{ background: getEventColor(group.event) + '18' }"
          >
            <image :src="group.svgIcon" class="event-badge-icon" />
          </view>
          <view class="event-info">
            <text class="event-name">{{ group.name }}</text>
            <text class="event-count">{{ group.records.length }}笔记录</text>
          </view>
          <text class="event-total" :class="{ positive: group.total >= 0 }">
            {{ group.total >= 0 ? "+" : "" }}¥{{
              formatAmount(Math.abs(group.total))
            }}
          </text>
        </view>
        <view
          v-for="item in group.records"
          :key="item._id"
          class="record-row sub"
        >
          <view class="record-dot" :class="item.type"></view>
          <view class="record-body">
            <text class="record-title">{{ item.title }}</text>
            <text class="record-date">{{ item.date }}</text>
          </view>
          <text class="record-amount" :class="item.type">
            {{ item.type === "income" ? "+" : "-" }}¥{{
              formatAmount(item.amount)
            }}
          </text>
          <view v-if="!isDemo" class="row-actions">
            <view class="act-btn" @click="editRecord(item._id)"
              ><image src="/static/icons/edit.svg" class="act-icon"
            /></view>
            <view class="act-btn act-danger" @click="confirmDelete(item)"
              ><image src="/static/icons/trash.svg" class="act-icon"
            /></view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from "vue";
import { onShow } from "@dcloudio/uni-app";
import { usePiggyBankStore } from "@/stores/piggyBank";
import { useBabyStore } from "@/stores/baby";
import {
  formatAmount,
  PIGGYBANK_EVENTS,
  PIGGYBANK_SOURCES,
  isDemoBaby,
} from "@/utils/constants";

const piggyBankStore = usePiggyBankStore();
const babyStore = useBabyStore();
const viewMode = ref("timeline");

const isDemo = computed(() => isDemoBaby(babyStore.currentBabyId));

const totalIncome = computed(() =>
  piggyBankStore.currentBabyRecords
    .filter((r) => r.type === "income")
    .reduce((s, r) => s + r.amount, 0),
);
const totalExpense = computed(() =>
  piggyBankStore.currentBabyRecords
    .filter((r) => r.type === "expense")
    .reduce((s, r) => s + r.amount, 0),
);

const getSourceIcon = (sourceId) => {
  const src = PIGGYBANK_SOURCES.find((s) => s.id === sourceId);
  return src?.svgIcon || "/static/icons/package.svg";
};
const getSourceColor = (sourceId) => {
  const colorMap = {
    birth_gift: "#FFA5C0",
    hundred_days: "#F97316",
    first_birthday: "#8B5CF6",
    new_year: "#E11D48",
    lucky_money: "#E11D48",
    gift: "#FFA5C0",
    allowance: "#F59E0B",
    other: "#6B7280",
  };
  return colorMap[sourceId] || "#6B7280";
};
const getEventColor = (eventId) => {
  const colorMap = {
    birth: "#FFA5C0",
    hundred_days: "#F97316",
    first_birthday: "#8B5CF6",
    new_year: "#E11D48",
    other: "#6B7280",
  };
  return colorMap[eventId] || "#6B7280";
};

const eventGroups = computed(() => {
  const records = piggyBankStore.currentBabyRecords.filter((r) => r.event);
  const map = {};
  records.forEach((r) => {
    if (!map[r.event]) map[r.event] = [];
    map[r.event].push(r);
  });
  return Object.entries(map).map(([eventId, recs]) => {
    const ev = PIGGYBANK_EVENTS.find((e) => e.id === eventId);
    return {
      event: eventId,
      name: ev?.name || eventId,
      svgIcon: ev?.svgIcon || "/static/icons/package.svg",
      total: recs.reduce(
        (s, r) => (r.type === "income" ? s + r.amount : s - r.amount),
        0,
      ),
      records: recs.sort((a, b) => new Date(b.date) - new Date(a.date)),
    };
  });
});

onShow(() => {
  piggyBankStore.loadRecords();
});
const goAdd = (type) => {
  uni.navigateTo({ url: `/pages/piggybank/add?type=${type}` });
};
const editRecord = (id) => {
  uni.navigateTo({ url: `/pages/piggybank/add?id=${id}` });
};

const confirmDelete = (item) => {
  uni.showModal({
    title: "确认删除",
    content: `确定要删除"${item.title}"吗？`,
    confirmColor: "#FF4D4F",
    success: async (res) => {
      if (res.confirm) {
        uni.showLoading({ title: "删除中..." });
        try {
          await piggyBankStore.deleteRecord(item._id);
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
</script>

<style lang="scss" scoped>
/* --- Page --- */
.page {
  min-height: 100vh;
  background: linear-gradient(180deg, #fdf2f8 0%, #fbe8f0 40%, #fde8ef 100%);
  padding: 0 28rpx;
  padding-bottom: 160rpx;
}

/* --- Balance Card --- */
.balance-card {
  position: relative;
  border-radius: 28rpx;
  overflow: hidden;
  margin-top: 20rpx;
  margin-bottom: 24rpx;
}
.balance-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%);
}
.balance-content {
  position: relative;
  padding: 40rpx 36rpx 24rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.balance-label {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.75);
  letter-spacing: 2rpx;
}
.balance-amount {
  font-size: 72rpx;
  font-weight: 800;
  color: #fff;
  margin: 12rpx 0 20rpx;
  text-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);
}
.balance-stats {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 20rpx;
  padding: 12rpx 32rpx;
  backdrop-filter: blur(8px);
  gap: 24rpx;
}
.stat-pill {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4rpx;
}
.stat-pill-label {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.7);
}
.stat-pill-val {
  font-size: 28rpx;
  font-weight: 700;
  color: #fff;
  &.income {
    color: #bbf7d0;
  }
  &.expense {
    color: #fecaca;
  }
}
.stat-divider {
  width: 1rpx;
  height: 40rpx;
  background: rgba(255, 255, 255, 0.25);
}
.balance-actions {
  position: relative;
  display: flex;
  gap: 16rpx;
  padding: 20rpx 36rpx 28rpx;
  justify-content: center;
}
.action-pill {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 14rpx 36rpx;
  border-radius: 24rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: #fff;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(4px);
  border: 1rpx solid rgba(255, 255, 255, 0.3);
}
.action-pill-icon {
  width: 28rpx;
  height: 28rpx;
}
.income-pill:active {
  background: rgba(255, 255, 255, 0.35);
}
.expense-pill:active {
  background: rgba(255, 255, 255, 0.35);
}

/* --- View Switch --- */
.view-switch {
  display: flex;
  justify-content: center;
  margin-bottom: 24rpx;
}
.switch-track {
  position: relative;
  display: flex;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 28rpx;
  padding: 6rpx;
  width: 320rpx;
  backdrop-filter: blur(8px);
  box-shadow:
    0 2rpx 12rpx rgba(244, 114, 182, 0.08),
    inset 0 1rpx 2rpx rgba(255, 255, 255, 0.6);
}
.switch-indicator {
  position: absolute;
  left: 6rpx;
  top: 6rpx;
  width: calc(50% - 6rpx);
  height: calc(100% - 12rpx);
  background: linear-gradient(135deg, #FF6B9D, #FFA5C0);
  border-radius: 22rpx;
  transition: transform 300ms cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4rpx 16rpx rgba(255, 107, 157, 0.35);
  &.right {
    transform: translateX(100%);
  }
}
.switch-btn {
  flex: 1;
  text-align: center;
  padding: 14rpx 0;
  font-size: 26rpx;
  font-weight: 600;
  color: #9ca3af;
  position: relative;
  z-index: 1;
}
.switch-track .switch-btn:first-of-type {
  color: #fff;
}
.switch-indicator.right ~ .switch-btn:first-of-type {
  color: #9ca3af;
}
.switch-indicator.right ~ .switch-btn:last-of-type {
  color: #fff;
}

/* --- Cards --- */
.card {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  border-radius: 24rpx;
  padding: 20rpx 24rpx;
  box-shadow: 0 4rpx 20rpx rgba(244, 114, 182, 0.06);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
}

/* --- Empty State --- */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60rpx 0;
}
.empty-img {
  width: 80rpx;
  height: 80rpx;
  margin-bottom: 20rpx;
  opacity: 0.5;
}
.empty-title {
  font-size: 30rpx;
  color: #9ca3af;
  font-weight: 600;
  margin-bottom: 8rpx;
}
.empty-desc {
  font-size: 24rpx;
  color: #d1d5db;
}

/* --- Record Row --- */
.record-row {
  display: flex;
  align-items: center;
  padding: 18rpx 0;
  border-bottom: 1rpx solid rgba(244, 114, 182, 0.06);
  &:last-child {
    border-bottom: none;
  }
  &.sub {
    padding-left: 8rpx;
  }
}
.record-icon {
  width: 60rpx;
  height: 60rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16rpx;
  flex-shrink: 0;
}
.record-icon-img {
  width: 32rpx;
  height: 32rpx;
}
.record-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 6rpx;
  margin-right: 16rpx;
  flex-shrink: 0;
  background: #d1d5db;
  &.income {
    background: #34d399;
  }
  &.expense {
    background: #FFA5C0;
  }
}
.record-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}
.record-title {
  font-size: 28rpx;
  color: #1f2937;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.record-meta {
  display: flex;
  align-items: center;
  gap: 4rpx;
}
.record-date {
  font-size: 22rpx;
  color: #9ca3af;
}
.record-remark {
  font-size: 22rpx;
  color: #9ca3af;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.record-amount {
  font-size: 30rpx;
  font-weight: 700;
  color: #374151;
  margin-left: 12rpx;
  flex-shrink: 0;
  &.income {
    color: #059669;
  }
  &.expense {
    color: #E11D48;
  }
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

/* --- Event View --- */
.event-view {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}
.event-card {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  border-radius: 24rpx;
  padding: 24rpx;
  box-shadow: 0 4rpx 20rpx rgba(244, 114, 182, 0.06);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
}
.event-header {
  display: flex;
  align-items: center;
  padding-bottom: 16rpx;
  margin-bottom: 8rpx;
  border-bottom: 1rpx solid rgba(244, 114, 182, 0.08);
}
.event-badge {
  width: 56rpx;
  height: 56rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16rpx;
}
.event-badge-icon {
  width: 32rpx;
  height: 32rpx;
}
.event-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}
.event-name {
  font-size: 30rpx;
  font-weight: 700;
  color: #1f2937;
}
.event-count {
  font-size: 22rpx;
  color: #9ca3af;
}
.event-total {
  font-size: 32rpx;
  font-weight: 800;
  color: #E11D48;
  &.positive {
    color: #059669;
  }
}
</style>
