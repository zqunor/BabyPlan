<template>
  <view class="container">
    <view class="period-tabs">
      <view
        v-for="p in periods"
        :key="p.id"
        class="period-tab"
        :class="{ active: period === p.id }"
        @click="switchPeriod(p.id)"
      >
        <text>{{ p.name }}</text>
      </view>
    </view>
    <view class="period-nav">
      <view v-if="period !== 'age'" class="nav-btn" @click="changeOffset(-1)"
        ><text>‹</text></view
      >
      <text class="nav-label">{{ navLabel }}</text>
      <view v-if="period !== 'age'" class="nav-btn" @click="changeOffset(1)"
        ><text>›</text></view
      >
    </view>

    <view class="summary-card">
      <text class="summary-title">支出合计</text>
      <text class="summary-amount">¥{{ formatAmount(periodTotal) }}</text>
      <view v-if="compareText" class="summary-compare">
        <text>较上期 {{ compareText }}</text>
      </view>
    </view>

    <!-- 支出分类（可点击跳转） -->
    <view class="chart-section">
      <view class="section-header">
        <text class="section-title">支出分类</text>
        <view class="chart-toggle">
          <view class="toggle-item" :class="{ active: chartType === 'bar' }" @click="chartType = 'bar'">
            <text>条形</text>
          </view>
          <view class="toggle-item" :class="{ active: chartType === 'pie' }" @click="chartType = 'pie'">
            <text>饼图</text>
          </view>
        </view>
      </view>

      <!-- 条形图 -->
      <view v-if="categoryStats.length && chartType === 'bar'" class="bar-chart">
        <view
          v-for="item in categoryStats"
          :key="item.id"
          class="bar-item"
          @click="goToCategoryDetail(item.id)"
        >
          <view class="bar-label">
            <image :src="item.svgIcon" class="bar-svg" />
            <text class="bar-name">{{ item.name }}</text>
          </view>
          <view class="bar-track">
            <view
              class="bar-fill"
              :style="{ width: item.percent + '%', background: item.color }"
            ></view>
          </view>
          <view class="bar-info">
            <text class="bar-amount">¥{{ formatAmount(item.amount) }} ({{ item.count }}笔)</text>
            <view class="bar-right">
              <text class="bar-percent">{{ item.percent }}%</text>
              <image src="/static/icons/arrow-right.svg" class="bar-arrow" />
            </view>
          </view>
        </view>
      </view>

      <!-- 饼图 -->
      <view v-if="categoryStats.length && chartType === 'pie'" class="pie-section">
        <view class="pie-wrap">
          <view class="pie-ring" :style="{ background: pieGradient }">
            <view class="pie-center">
              <text class="pie-total-label">总计</text>
              <text class="pie-total-amount">¥{{ formatAmount(periodTotal) }}</text>
            </view>
          </view>
        </view>
        <view class="pie-legend">
          <view
            v-for="item in categoryStats"
            :key="item.id"
            class="legend-item"
            @click="goToCategoryDetail(item.id)"
          >
            <view class="legend-dot" :style="{ background: item.color }"></view>
            <text class="legend-name">{{ item.name }}</text>
            <text class="legend-amount">¥{{ formatAmount(item.amount) }}</text>
            <text class="legend-percent">{{ item.percent }}%</text>
          </view>
        </view>
      </view>

      <view v-if="!categoryStats.length" class="chart-placeholder"><text>暂无数据</text></view>
    </view>

    <!-- 趋势图 -->
    <view class="chart-section">
      <view class="trend-header">
        <text class="section-title">{{ trendTitle }}</text>
      </view>
      <scroll-view
        v-if="trendEntries.length"
        class="column-chart"
        scroll-x
        :scroll-left="scrollLeft"
      >
        <view class="column-area">
          <view
            v-for="item in trendEntries"
            :key="item.label"
            class="column-item"
          >
            <text class="column-val">{{
              item.value > 0 ? "¥" + formatAmount(item.value) : ""
            }}</text>
            <view
              class="column-bar"
              :style="{ height: item.heightPercent + '%' }"
            ></view>
            <text class="column-label">{{ item.label }}</text>
          </view>
        </view>
      </scroll-view>
      <view v-else class="chart-placeholder"><text>暂无数据</text></view>
    </view>

    <!-- 支出明细 -->
    <view class="chart-section">
      <view class="detail-header">
        <text class="section-title">支出明细</text>
        <view
          class="sort-toggle"
          @click="detailSort = detailSort === 'desc' ? 'asc' : 'desc'"
        >
          <image
            :src="
              detailSort === 'desc'
                ? '/static/icons/sort-desc.svg'
                : '/static/icons/sort-asc.svg'
            "
            class="sort-toggle-icon"
          />
          <text class="sort-toggle-text">{{
            detailSort === "desc" ? "最新" : "最早"
          }}</text>
        </view>
      </view>
      <view v-if="periodExpenses.length" class="detail-list">
        <view
          v-for="item in periodExpenses"
          :key="item._id"
          class="detail-item"
          @click="editExpense(item._id)"
        >
          <view
            class="detail-icon"
            :style="{ background: getCategoryColor(item.category) + '15' }"
          >
            <image :src="getCategorySvg(item.category)" class="detail-svg" />
          </view>
          <view class="detail-info">
            <text class="detail-name">{{
              getCategoryName(item.category)
            }}</text>
            <text class="detail-date">{{ item.date }}</text>
            <text v-if="item.remark" class="detail-remark">{{
              item.remark
            }}</text>
          </view>
          <text class="detail-amount">-¥{{ formatAmount(item.amount) }}</text>
        </view>
      </view>
      <view v-else class="chart-placeholder"><text>暂无支出记录</text></view>
    </view>
  </view>
  <CustomTabBar :current="2" />
</template>

<script setup>
import { ref, computed, watch, nextTick } from "vue";
import { onShow } from "@dcloudio/uni-app";
import { useExpenseStore } from "@/stores/expense";
import { useBabyStore } from "@/stores/baby";
import {
  EXPENSE_CATEGORIES,
  formatAmount,
  getDateRange,
  formatDate,
} from "@/utils/constants";

const expenseStore = useExpenseStore();
const babyStore = useBabyStore();

const periods = [
  { id: "day", name: "日" },
  { id: "week", name: "周" },
  { id: "month", name: "月" },
  { id: "year", name: "年" },
  { id: "age", name: "月龄" },
];
const period = ref("month");
const offset = ref(0);
const detailSort = ref("desc");
const chartType = ref("bar");
const dateRange = computed(() =>
  period.value === "age" ? null : getDateRange(period.value, offset.value),
);

const navLabel = computed(() => {
  if (period.value === "age") {
    const baby = babyStore.currentBaby;
    return baby ? `${baby.name} 月龄统计` : "月龄统计";
  }
  return dateRange.value?.label || "";
});

const periodTotal = computed(() => {
  if (period.value === "age") {
    return expenseStore.currentBabyExpenses.reduce((s, e) => s + e.amount, 0);
  }
  const { start, end } = dateRange.value;
  return expenseStore.currentBabyExpenses
    .filter((e) => e.date >= start && e.date <= end)
    .reduce((s, e) => s + e.amount, 0);
});

const compareText = computed(() => {
  if (period.value === "age") return "";
  const prevRange = getDateRange(period.value, offset.value - 1);
  const prevTotal = expenseStore.currentBabyExpenses
    .filter((e) => e.date >= prevRange.start && e.date <= prevRange.end)
    .reduce((s, e) => s + e.amount, 0);
  if (prevTotal === 0 && periodTotal.value > 0) return "首次记录";
  if (prevTotal === 0) return "";
  const diff = (((periodTotal.value - prevTotal) / prevTotal) * 100).toFixed(0);
  return diff > 0 ? `增加${diff}%` : `减少${Math.abs(diff)}%`;
});

const categoryStats = computed(() => {
  let filtered;
  if (period.value === "age") {
    filtered = expenseStore.currentBabyExpenses;
  } else {
    const { start, end } = dateRange.value;
    filtered = expenseStore.currentBabyExpenses.filter(
      (e) => e.date >= start && e.date <= end,
    );
  }
  const map = {};
  const countMap = {};
  filtered.forEach((e) => {
    map[e.category] = (map[e.category] || 0) + e.amount;
    countMap[e.category] = (countMap[e.category] || 0) + 1;
  });
  const total = Object.values(map).reduce((s, v) => s + v, 0);
  return EXPENSE_CATEGORIES.map((cat) => ({
    ...cat,
    amount: map[cat.id] || 0,
    count: countMap[cat.id] || 0,
    percent: total > 0 ? Math.round(((map[cat.id] || 0) / total) * 100) : 0,
  }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount);
});

const pieGradient = computed(() => {
  const stats = categoryStats.value;
  if (!stats.length) return '#F3F4F6';
  const segments = [];
  let acc = 0;
  stats.forEach(item => {
    const start = acc;
    acc += item.percent * 3.6; // 360deg
    segments.push(`${item.color} ${start}deg ${acc}deg`);
  });
  return `conic-gradient(${segments.join(', ')})`;
});

// 当前时段支出明细
const periodExpenses = computed(() => {
  let list;
  if (period.value === "age") {
    list = [...expenseStore.currentBabyExpenses];
  } else {
    const { start, end } = dateRange.value;
    list = expenseStore.currentBabyExpenses.filter(
      (e) => e.date >= start && e.date <= end,
    );
  }
  return [...list].sort((a, b) => {
    const da = new Date(a.date),
      db = new Date(b.date);
    return detailSort.value === "desc" ? db - da : da - db;
  });
});

const getCategorySvg = (id) =>
  EXPENSE_CATEGORIES.find((c) => c.id === id)?.svgIcon ||
  "/static/icons/package.svg";
const getCategoryName = (id) =>
  EXPENSE_CATEGORIES.find((c) => c.id === id)?.name || id;
const getCategoryColor = (id) =>
  EXPENSE_CATEGORIES.find((c) => c.id === id)?.color || "#8C8C8C";

const goToCategoryDetail = (categoryId) => {
  let url = `/pages/expense/list?category=${categoryId}`;
  if (dateRange.value) {
    url += `&start=${dateRange.value.start}&end=${dateRange.value.end}`;
  }
  uni.navigateTo({ url });
};

const editExpense = (id) => {
  uni.navigateTo({ url: `/pages/expense/index?id=${id}` });
};

const trendTitle = computed(() => {
  const map = {
    day: "日趋势",
    week: "周趋势",
    month: "月趋势",
    year: "年趋势",
    age: "月龄趋势",
  };
  return map[period.value] || "趋势";
});

const trendEntries = computed(() => {
  const expenses = expenseStore.currentBabyExpenses;
  if (!expenses.length) return [];
  const buckets = {};
  if (period.value === "age") {
    const baby = babyStore.currentBaby;
    if (!baby?.birthday) return [];
    const birth = new Date(baby.birthday);
    const now = new Date();
    const totalMonths =
      (now.getFullYear() - birth.getFullYear()) * 12 +
      now.getMonth() -
      birth.getMonth();
    const maxMonth = Math.min(totalMonths, 36);
    const arr = [];
    for (let m = 0; m <= maxMonth; m++) {
      const mStart = new Date(
        birth.getFullYear(),
        birth.getMonth() + m,
        birth.getDate(),
      );
      const mEnd = new Date(
        birth.getFullYear(),
        birth.getMonth() + m + 1,
        birth.getDate() - 1,
      );
      const start = formatDate(mStart);
      const end = formatDate(mEnd);
      const total = expenses
        .filter((e) => e.date >= start && e.date <= end)
        .reduce((s, e) => s + e.amount, 0);
      arr.push({ label: m + "月龄", value: total });
    }
    const max = Math.max(...arr.map((b) => b.value), 1);
    return arr.map((b) => ({
      ...b,
      heightPercent: Math.round((b.value / max) * 100),
    }));
  } else if (period.value === "day") {
    for (let i = 29; i >= 0; i--) {
      const r = getDateRange("day", offset.value - i);
      buckets[r.start] = { label: r.start.substring(5), value: 0 };
    }
    expenses.forEach((e) => {
      if (buckets[e.date]) buckets[e.date].value += e.amount;
    });
  } else if (period.value === "week") {
    for (let i = 11; i >= 0; i--) {
      const r = getDateRange("week", offset.value - i);
      const key = r.start;
      buckets[key] = { label: r.start.substring(5), value: 0 };
      expenses.forEach((e) => {
        if (e.date >= r.start && e.date <= r.end)
          buckets[key].value += e.amount;
      });
    }
  } else if (period.value === "month") {
    for (let i = 11; i >= 0; i--) {
      const r = getDateRange("month", offset.value - i);
      const key = r.start.substring(0, 7);
      buckets[key] = { label: r.start.substring(5, 7) + "月", value: 0 };
      expenses.forEach((e) => {
        if (e.date >= r.start && e.date <= r.end)
          buckets[key].value += e.amount;
      });
    }
  } else if (period.value === "year") {
    for (let i = 4; i >= 0; i--) {
      const r = getDateRange("year", offset.value - i);
      const key = r.start.substring(0, 4);
      buckets[key] = { label: key, value: 0 };
      expenses.forEach((e) => {
        if (e.date >= r.start && e.date <= r.end)
          buckets[key].value += e.amount;
      });
    }
  }
  const entries = Object.values(buckets);
  const max = Math.max(...entries.map((e) => e.value), 1);
  return entries.map((e) => ({
    ...e,
    heightPercent: Math.round((e.value / max) * 100),
  }));
});

const switchPeriod = (p) => {
  period.value = p;
  offset.value = 0;
};
const changeOffset = (dir) => {
  offset.value += dir;
};

const scrollLeft = ref(0);

watch(
  trendEntries,
  (entries) => {
    if (entries.length > 0) {
      nextTick(() => {
        scrollLeft.value = 0;
        nextTick(() => {
          scrollLeft.value = entries.length * 60;
        });
      });
    }
  },
  { immediate: true },
);

onShow(() => {
  expenseStore.loadExpenses();
});
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background: linear-gradient(180deg, #fef7fb 0%, #fdf2f8 40%, #f9f9fb 100%);
  padding: 20rpx 28rpx;
  padding-bottom: 140rpx;
}
.period-tabs {
  display: flex;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 20rpx;
  padding: 6rpx;
  margin-bottom: 20rpx;
  backdrop-filter: blur(8px);
}
.period-tab {
  flex: 1;
  text-align: center;
  padding: 14rpx 0;
  font-size: 26rpx;
  font-weight: 600;
  color: #9ca3af;
  border-radius: 16rpx;
  transition: all 200ms;
  &.active {
    background: linear-gradient(135deg, #FFA5C0, #FFB8CF);
    color: #fff;
    box-shadow: 0 4rpx 12rpx rgba(244, 114, 182, 0.15);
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
.summary-card {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  border-radius: 24rpx;
  padding: 40rpx;
  margin-bottom: 20rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  border: 1rpx solid rgba(255, 255, 255, 0.5);
  box-shadow: 0 4rpx 20rpx rgba(244, 114, 182, 0.06);
}
.summary-title {
  font-size: 28rpx;
  color: #9ca3af;
  margin-bottom: 12rpx;
}
.summary-amount {
  font-size: 64rpx;
  font-weight: 800;
  color: #FF6B9D;
  margin-bottom: 12rpx;
}
.summary-compare {
  font-size: 24rpx;
  color: #FF6B9D;
  background: rgba(255, 107, 157, 0.08);
  padding: 6rpx 16rpx;
  border-radius: 12rpx;
}
.chart-section {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  border-radius: 24rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 20rpx rgba(244, 114, 182, 0.06);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
}
.section-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 20rpx;
  display: block;
}
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
  .section-title { margin-bottom: 0; }
}
.chart-toggle {
  display: flex;
  background: rgba(248, 250, 252, 0.8);
  border-radius: 20rpx;
  padding: 4rpx;
  border: 1rpx solid rgba(244, 114, 182, 0.08);
}
.toggle-item {
  padding: 8rpx 24rpx;
  border-radius: 16rpx;
  transition: all 200ms;
  text { font-size: 22rpx; color: #9ca3af; font-weight: 600; }
  &.active {
    background: #fff;
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
    text { color: #FF6B9D; font-weight: 700; }
  }
}
.trend-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.chart-placeholder {
  height: 200rpx;
  background: rgba(248, 250, 252, 0.6);
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9ca3af;
  font-size: 28rpx;
}

/* 分类柱状图 */
.bar-chart {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
.bar-item {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  padding: 14rpx 16rpx;
  border-radius: 16rpx;
  background: rgba(248, 250, 252, 0.6);
}
.bar-label {
  display: flex;
  align-items: center;
  gap: 8rpx;
}
.bar-svg {
  width: 32rpx;
  height: 32rpx;
}
.bar-name {
  font-size: 26rpx;
  color: #374151;
  font-weight: 500;
}
.bar-track {
  height: 20rpx;
  background: rgba(244, 114, 182, 0.06);
  border-radius: 12rpx;
  overflow: hidden;
}
.bar-fill {
  height: 100%;
  border-radius: 12rpx;
  transition: width 0.3s;
  min-width: 4rpx;
}
.bar-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.bar-amount {
  font-size: 24rpx;
  color: #1f2937;
  font-weight: 700;
}
.bar-right {
  display: flex;
  align-items: center;
  gap: 8rpx;
}
.bar-percent {
  font-size: 22rpx;
  color: #9ca3af;
}
.bar-arrow {
  width: 18rpx;
  height: 18rpx;
  opacity: 0.3;
}

/* 饼图 */
.pie-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32rpx;
}
.pie-wrap {
  display: flex;
  justify-content: center;
  padding: 16rpx 0;
}
.pie-ring {
  width: 320rpx;
  height: 320rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.04);
}
.pie-center {
  width: 180rpx;
  height: 180rpx;
  border-radius: 50%;
  background: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4rpx;
}
.pie-total-label {
  font-size: 22rpx;
  color: #9ca3af;
  font-weight: 600;
}
.pie-total-amount {
  font-size: 28rpx;
  color: #1f2937;
  font-weight: 800;
}
.pie-legend {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
.legend-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 8rpx 0;
}
.legend-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 4rpx;
  flex-shrink: 0;
}
.legend-name {
  font-size: 26rpx;
  color: #374151;
  font-weight: 600;
  flex: 1;
}
.legend-amount {
  font-size: 26rpx;
  color: #1f2937;
  font-weight: 700;
}
.legend-percent {
  font-size: 24rpx;
  color: #9ca3af;
  font-weight: 600;
  width: 80rpx;
  text-align: right;
}

/* 趋势图 */
.column-chart {
  padding: 20rpx 0;
  overflow-x: auto;
}
.column-area {
  display: flex;
  align-items: flex-end;
  height: 300rpx;
  padding-bottom: 40rpx;
  min-width: 100%;
  gap: 4rpx;
}
.column-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  min-width: 60rpx;
  height: 100%;
  justify-content: flex-end;
}
.column-val {
  font-size: 16rpx;
  color: #9ca3af;
  margin-bottom: 8rpx;
  white-space: nowrap;
}
.column-bar {
  width: 36rpx;
  background: linear-gradient(180deg, #FFB8CF 0%, #FFCFDF 100%);
  border-radius: 8rpx 8rpx 0 0;
  min-height: 4rpx;
  transition: height 0.3s;
}
.column-label {
  font-size: 16rpx;
  color: #999;
  margin-top: 8rpx;
  white-space: nowrap;
}

/* 支出明细 */
.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}
.detail-header .section-title {
  margin-bottom: 0;
}
.sort-toggle {
  display: flex;
  align-items: center;
  gap: 4rpx;
  padding: 8rpx 16rpx;
  background: rgba(248, 250, 252, 0.8);
  border-radius: 16rpx;
  border: 1rpx solid rgba(244, 114, 182, 0.06);
}
.sort-toggle-icon {
  width: 24rpx;
  height: 24rpx;
}
.sort-toggle-text {
  font-size: 22rpx;
  color: #6b7280;
}
.detail-list {
  display: flex;
  flex-direction: column;
}
.detail-item {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1rpx solid rgba(244, 114, 182, 0.06);
  &:last-child {
    border-bottom: none;
  }
}
.detail-icon {
  width: 56rpx;
  height: 56rpx;
  border-radius: 14rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16rpx;
  flex-shrink: 0;
}
.detail-svg {
  width: 32rpx;
  height: 32rpx;
}
.detail-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.detail-name {
  font-size: 28rpx;
  color: #333;
  margin-bottom: 4rpx;
}
.detail-date {
  font-size: 22rpx;
  color: #999;
}
.detail-remark {
  font-size: 22rpx;
  color: #999;
  margin-top: 2rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.detail-amount {
  font-size: 30rpx;
  font-weight: 700;
  color: #E11D48;
  flex-shrink: 0;
  margin-left: 12rpx;
}
</style>
