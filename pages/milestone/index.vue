<template>
  <view class="page">
    <!-- 顶部控制区 -->
    <view class="controls">
      <view class="view-switch-box">
        <view class="switch-track">
          <view class="switch-indicator" :class="indicatorClass"></view>
          <view class="switch-btn" @click="viewMode = 'time'"><text>时间轴</text></view>
          <view class="switch-btn" @click="viewMode = 'age'"><text>月龄</text></view>
          <view class="switch-btn" @click="viewMode = 'vaccine'"><text>疫苗</text></view>
        </view>
        <view
          v-if="viewMode === 'time' || viewMode === 'age'"
          class="sort-btn"
          @click="sortOrder = sortOrder === 'desc' ? 'asc' : 'desc'"
        >
          <image :src="sortOrder === 'desc' ? '/static/icons/sort-desc.svg' : '/static/icons/sort-asc.svg'" class="sort-icon" />
        </view>
      </view>

      <!-- 类型筛选 (仅时间轴/月龄) -->
      <scroll-view v-if="viewMode !== 'vaccine'" scroll-x class="filter-scroll" :show-scrollbar="false">
        <view class="filter-row">
          <view
            v-for="t in typeFilters"
            :key="t.id"
            class="filter-chip"
            :class="[
              { active: !sortMode && activeType === t.id },
              { 'sort-mode': sortMode && t.id !== 'all' },
              { 'sort-picked': sortMode && swapTarget === t.id },
              t.svgIcon ? '' : 'no-icon'
            ]"
            @tap="onChipTap(t)"
            @longpress="onChipLongPress"
          >
            <view v-if="t.svgIcon" class="chip-icon-box">
              <image :src="t.svgIcon" class="chip-icon" />
            </view>
            <text class="chip-text">{{ t.name }}</text>
          </view>
          <view v-if="sortMode" class="filter-chip done-chip" @tap="finishSort">
            <text class="chip-text">完成</text>
          </view>
        </view>
        <view v-if="sortMode" class="sort-hint">
          <text>点击两个标签交换位置</text>
        </view>
      </scroll-view>

      <!-- 疫苗子 Tab（仅疫苗视图） -->
      <view v-if="viewMode === 'vaccine'" class="vaccine-sub-tabs">
        <view class="sub-tab" :class="{ active: vaccineTab === 'schedule' }" @click="vaccineTab = 'schedule'">
          <text>接种时间表</text>
        </view>
        <view class="sub-tab" :class="{ active: vaccineTab === 'records' }" @click="vaccineTab = 'records'">
          <text>接种记录</text>
        </view>
      </view>
    </view>

    <!-- ====== 1. 时间轴视图 ====== -->
    <view v-if="viewMode === 'time'" class="timeline-container">
      <view v-if="displayList.length === 0" class="empty-state">
        <image src="/static/icons/growth.svg" class="empty-icon" />
        <text>还没有记录哦</text>
      </view>
      <view v-for="(item, index) in displayList" :key="item._id" class="milestone-card-item">
        <view class="item-visual">
          <view class="date-side">
            <text class="day">{{ item.date.split('-')[2] }}</text>
            <text class="month">{{ item.date.split('-')[1] }}月</text>
          </view>
          <view class="line-rail">
            <view class="dot" :class="item.type"></view>
            <view v-if="index < displayList.length - 1" class="line"></view>
          </view>
        </view>
        <view class="tl-card" @click="editMilestone(item._id)">
          <view class="card-top">
            <text class="card-title">{{ item.title }}</text>
            <view class="card-right-info">
              <view class="age-label">{{ babyAge(item.date) }}</view>
              <view class="tag-row">
                <view class="type-tag" :class="item.type">{{ getTypeName(item.type) }}</view>
                <view v-if="item.type === 'vaccine' && item.dose_num" class="dose-tag">
                  第{{ item.dose_num }}/{{ getVaccineTotal(item.vaccine_name) }}针
                </view>
              </view>
            </view>
          </view>
          <text v-if="item.content" class="card-body-text">{{ item.content }}</text>
          <view v-if="item.height || item.weight" class="stats-row">
            <view v-if="item.height" class="stat-pill blue"><text class="label">身高</text><text class="val">{{ item.height }}<text class="unit">cm</text></text></view>
            <view v-if="item.weight" class="stat-pill green"><text class="label">体重</text><text class="val">{{ item.weight }}<text class="unit">kg</text></text></view>
          </view>
          <view v-if="item.images?.length" class="card-images">
            <image v-for="(img, i) in item.images.slice(0,3)" :key="i" :src="img" mode="aspectFill" class="thumb" />
          </view>
        </view>
      </view>
    </view>

    <!-- ====== 2. 月龄视图 ====== -->
    <view v-if="viewMode === 'age'" class="age-view-container">
      <view v-if="ageGroupedList.length === 0" class="empty-state">
        <image src="/static/icons/growth.svg" class="empty-icon" />
        <text>还没有记录哦</text>
      </view>
      <view v-for="group in ageGroupedList" :key="group.month" class="age-group-block">
        <view class="age-sticky-header">
          <text class="age-title">{{ group.label }}</text>
          <text class="age-count">{{ group.items.length }} 条</text>
        </view>
        <view class="group-cards">
          <view v-for="item in group.items" :key="item._id" class="mini-card" @click="editMilestone(item._id)">
            <view class="mini-icon-box" :class="item.type">
              <image :src="getTypeIcon(item.type)" class="mini-icon" />
            </view>
            <view class="mini-content">
              <text class="mini-title">{{ item.title }}</text>
              <text class="mini-date">{{ item.date }}</text>
            </view>
            <image src="/static/icons/arrow-right.svg" class="mini-arrow" />
          </view>
        </view>
      </view>
    </view>

    <!-- ====== 3. 疫苗子视图 ====== -->
    <view v-if="viewMode === 'vaccine'">

      <!-- 3a. 接种时间表 -->
      <view v-if="vaccineTab === 'schedule'" class="schedule-view">
        <!-- 美柚风格 · 接种时间表 -->
        <view class="meiyou-header">
          <view class="mh-col left"><text class="mh-label free-label">免费</text></view>
          <view class="mh-col center">
            <image src="/static/icons/vaccine.svg" class="mh-icon" />
          </view>
          <view class="mh-col right"><text class="mh-label paid-label">自费</text></view>
        </view>
        <view class="mh-divider"></view>

        <view class="meiyou-timeline">
          <!-- 中心竖线 -->
          <view class="center-rail"></view>

          <view v-for="(period, pIdx) in filteredSchedule" :key="period.age" class="tl-row" :class="{ 'tl-row-current': isPeriodCurrent(period) }">
            <!-- 左侧：免费疫苗 -->
            <view class="tl-col left">
              <view v-for="v in period.items.filter(i => !i.paid)" :key="v.name + v.dose" class="vaccine-pill free" :class="{ completed: isDoseCompleted(v.name, v.dose) }" @click="handleScheduleClick(v)">
                <view class="pill-main">
                  <text class="pill-name">{{ getShortName(v.name) }}</text>
                  <text class="pill-dose">第{{ v.dose }}剂</text>
                </view>
                <image v-if="isDoseCompleted(v.name, v.dose)" src="/static/icons/check-circle.svg" class="pill-check-svg" />
              </view>
            </view>

            <!-- 中心节点 -->
            <view class="tl-col center">
              <view class="tl-node" :class="{ done: isPeriodDone(period), current: isPeriodCurrent(period) }">
                <text class="node-label">{{ period.ageLabel }}</text>
              </view>
            </view>

            <!-- 右侧：自费疫苗 -->
            <view class="tl-col right">
              <view v-for="v in period.items.filter(i => i.paid)" :key="v.name + v.dose" class="vaccine-pill paid" :class="{ completed: isDoseCompleted(v.name, v.dose) }" @click="handleScheduleClick(v)">
                <view class="pill-main">
                  <text class="pill-name">{{ getShortName(v.name) }}</text>
                  <text class="pill-dose">第{{ v.dose }}剂</text>
                </view>
                <image v-if="isDoseCompleted(v.name, v.dose)" src="/static/icons/check-circle.svg" class="pill-check-svg" />
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 3b. 按疫苗种类（参考美柚样式） -->
      <view v-if="vaccineTab === 'records'" class="vaccine-by-type-view">
        <!-- 排序控制 -->
        <view v-if="vaccineFullList.length > 0" class="records-sort-bar">
          <text class="records-sort-label">按首针时间</text>
          <view class="records-sort-toggle" @click="recordsSortOrder = recordsSortOrder === 'asc' ? 'desc' : 'asc'">
            <text>{{ recordsSortOrder === 'asc' ? '正序 ↑' : '倒序 ↓' }}</text>
          </view>
        </view>
        <view v-if="vaccineFullList.length === 0" class="empty-state">
          <image src="/static/icons/vaccine.svg" class="empty-icon" />
          <text>暂无疫苗记录</text>
        </view>

        <view v-for="vaccine in vaccineFullList" :key="vaccine.name" class="vcard">
          <!-- 疫苗标题栏 -->
          <view class="vcard-header">
            <view class="vcard-type-tag" :class="vaccine.type">{{ vaccine.type === 'paid' ? '自费' : '免费' }}</view>
            <text class="vcard-name">{{ vaccine.name }}</text>
          </view>

          <!-- 每一剂 -->
          <view v-for="dose in vaccine.doses" :key="dose.num" class="vcard-dose">
            <view class="dose-left">
              <text class="dose-title">第 {{ dose.num }} 剂</text>
              <view v-if="dose.record" class="dose-info">
                <text class="dose-date">{{ dose.record.date }}  {{ getWeekday(dose.record.date) }}</text>
                <text class="dose-age">{{ babyAge(dose.record.date) }}</text>
              </view>
              <view v-else class="dose-info">
                <text class="dose-date pending-text">{{ dose.suggestLabel || '待接种' }}</text>
              </view>
            </view>
            <view class="dose-right">
              <view v-if="dose.record" class="dose-status-box">
                <view class="badge-done"><text>已接种</text></view>
                <text class="action-link" @click="editMilestone(dose.record._id)">查看详情 ›</text>
              </view>
              <view v-else class="dose-status-box">
                <view class="badge-pending"><text>待开始</text></view>
                <text class="action-link" @click="addVaccineDose(vaccine.name, dose.num)">去记录 ›</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- FAB -->
    <view v-if="!isDemo" class="fab-btn" @click="addMilestone">
      <image src="/static/icons/plus.svg" class="fab-icon" />
    </view>
  </view>
  <CustomTabBar :current="1" />
</template>

<script setup>
import { ref, computed, onUnmounted } from "vue";
import { onShow } from "@dcloudio/uni-app";
import { useMilestoneStore } from "@/stores/milestone";
import { useBabyStore } from "@/stores/baby";
import { MILESTONE_TYPES, calculateAgeAtDate, isDemoBaby } from "@/utils/constants";
import { VACCINE_LIST, VACCINE_SCHEDULE } from "@/utils/vaccines";

const milestoneStore = useMilestoneStore();
const babyStore = useBabyStore();

const isDemo = computed(() => isDemoBaby(babyStore.currentBabyId));

const viewMode = ref("time");
const vaccineTab = ref("schedule");
const recordsSortOrder = ref("asc");
const activeType = ref("all");
const sortOrder = ref("desc");

// --- 筛选 tab 排序 ---
const SORT_KEY = 'milestone_filter_order';
const loadSavedOrder = () => {
  try {
    const saved = uni.getStorageSync(SORT_KEY);
    if (saved) {
      const ids = JSON.parse(saved);
      const map = {};
      MILESTONE_TYPES.forEach(t => map[t.id] = t);
      const ordered = ids.filter(id => map[id]).map(id => map[id]);
      // 追加新增的类型（不在已保存列表中的）
      MILESTONE_TYPES.forEach(t => { if (!ids.includes(t.id)) ordered.push(t); });
      return ordered;
    }
  } catch (e) {}
  return [...MILESTONE_TYPES];
};
const typeOrder = ref(loadSavedOrder());
const typeFilters = computed(() => [{ id: "all", name: "全部", svgIcon: "" }, ...typeOrder.value]);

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
    activeType.value = t.id;
    return;
  }
  // 排序模式下，"全部" 不参与排序
  if (t.id === 'all') return;
  if (!swapTarget.value) {
    swapTarget.value = t.id;
  } else {
    if (swapTarget.value === t.id) {
      swapTarget.value = null;
      return;
    }
    // 交换两个 tab
    const arr = [...typeOrder.value];
    const i = arr.findIndex(x => x.id === swapTarget.value);
    const j = arr.findIndex(x => x.id === t.id);
    if (i !== -1 && j !== -1) {
      [arr[i], arr[j]] = [arr[j], arr[i]];
      typeOrder.value = arr;
    }
    swapTarget.value = null;
  }
};

const finishSort = () => {
  sortMode.value = false;
  swapTarget.value = null;
  const ids = typeOrder.value.map(t => t.id);
  uni.setStorageSync(SORT_KEY, JSON.stringify(ids));
};

const indicatorClass = computed(() =>
  viewMode.value === 'time' ? 'pos-0' : viewMode.value === 'age' ? 'pos-1' : 'pos-2'
);

// --- 数据列表 ---
const displayList = computed(() => {
  const list = milestoneStore.filteredMilestones(activeType.value);
  return [...list].sort((a, b) => {
    const da = new Date(a.date), db = new Date(b.date);
    return sortOrder.value === "desc" ? db - da : da - db;
  });
});

// --- 疫苗接种时间表 ---
const filteredSchedule = computed(() => VACCINE_SCHEDULE);

const getShortName = (name) => {
  const info = VACCINE_LIST.find(v => v.name === name);
  return info?.short || name.replace(/疫苗/g, '').replace(/\(.*?\)/g, '').trim();
};

const handleScheduleClick = (v) => {
  if (isDoseCompleted(v.name, v.dose)) {
    // 找到已有记录
    const record = milestoneStore.currentBabyMilestones.find(
      m => m.type === 'vaccine' && m.dose_num === v.dose &&
        (m.vaccine_name === v.name || (m.vaccine_name && (m.vaccine_name.includes(v.name) || v.name.includes(m.vaccine_name))))
    );
    if (record) editMilestone(record._id);
  } else {
    addVaccineDose(v.name, v.dose);
  }
};

const babyAgeInMonths = computed(() => {
  const birthday = babyStore.currentBaby?.birthday;
  if (!birthday) return -1;
  const b = new Date(birthday), now = new Date();
  return (now.getFullYear() - b.getFullYear()) * 12 + now.getMonth() - b.getMonth();
});

const isPeriodDone = (period) => babyAgeInMonths.value > period.age;
const isPeriodCurrent = (period) => {
  const ageM = babyAgeInMonths.value;
  return ageM >= period.age && ageM < period.age + 2;
};

const isDoseCompleted = (name, dose) => {
  return milestoneStore.currentBabyMilestones.some(
    m => m.type === 'vaccine' && m.dose_num === dose &&
      (m.vaccine_name === name || (m.vaccine_name && (m.vaccine_name.includes(name) || name.includes(m.vaccine_name))))
  );
};

// --- 疫苗聚合（按种类，参考美柚样式） ---
// 模糊匹配：先精确匹配，再尝试包含匹配（解决"手足口疫苗" vs "手足口疫苗(EV71)"等问题）
const getVaccineInfo = (name) => {
  if (!name) return null;
  return VACCINE_LIST.find(i => i.name === name)
    || VACCINE_LIST.find(i => i.name.includes(name) || name.includes(i.name));
};
const getVaccineTotal = (name) => getVaccineInfo(name)?.total_doses || 6;

// 构建完整疫苗列表：包含所有已接种疫苗 + 对应的全部剂次（已完成 + 待完成）
const vaccineFullList = computed(() => {
  const records = milestoneStore.currentBabyMilestones.filter(
    m => m.type === 'vaccine' && m.vaccine_name
  );
  // 按疫苗名分组
  const groups = {};
  records.forEach(m => {
    if (!groups[m.vaccine_name]) groups[m.vaccine_name] = [];
    groups[m.vaccine_name].push(m);
  });
  // 为每种疫苗生成完整剂次列表
  const result = Object.keys(groups).map(name => {
    const vInfo = getVaccineInfo(name);
    const totalDoses = vInfo?.total_doses || Math.max(...groups[name].map(r => r.dose_num || 1));
    const doses = [];
    for (let i = 1; i <= totalDoses; i++) {
      const record = groups[name].find(r => r.dose_num === i);
      doses.push({ num: i, record: record || null });
    }
    // 首针日期和总剂次用于排序
    const firstRecord = groups[name]
      .filter(r => r.date)
      .sort((a, b) => new Date(a.date) - new Date(b.date))[0];
    const firstDoseDate = firstRecord?.date || '9999-12-31';
    return {
      name,
      type: vInfo?.type || 'free',
      doses,
      firstDoseDate,
      totalDoses
    };
  });
  // 按首针接种时间排序，同日按总剂次排序（正序时少的在前，倒序时少的在后）
  result.sort((a, b) => {
    const da = new Date(a.firstDoseDate), db = new Date(b.firstDoseDate);
    const dir = recordsSortOrder.value === 'asc' ? 1 : -1;
    const dateDiff = da - db;
    if (dateDiff !== 0) return dateDiff * dir;
    return (a.totalDoses - b.totalDoses) * dir;
  });
  return result;
});

const WEEKDAYS = ['星期日','星期一','星期二','星期三','星期四','星期五','星期六'];
const getWeekday = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return WEEKDAYS[d.getDay()];
};

const addVaccineDose = (vaccineName, doseNum) => {
  // 跳转到添加页面并预填疫苗信息
  uni.navigateTo({ url: `/pages/milestone/add?preVaccine=${encodeURIComponent(vaccineName)}&preDose=${doseNum}` });
};

// --- 月龄视图 ---
const ageGroupedList = computed(() => {
  const birthday = babyStore.currentBaby?.birthday;
  if (!birthday) return [];
  const bDate = new Date(birthday);
  const grouped = {};
  displayList.value.forEach(item => {
    const d = new Date(item.date);
    let months = (d.getFullYear() - bDate.getFullYear()) * 12 + d.getMonth() - bDate.getMonth();
    if (d.getDate() < bDate.getDate()) months--;
    const mAge = Math.max(0, months);
    if (!grouped[mAge]) grouped[mAge] = [];
    grouped[mAge].push(item);
  });
  return Object.keys(grouped).map(Number).sort((a, b) => sortOrder.value === 'desc' ? b - a : a - b).map(m => {
    let label = m === 0 ? '出生' : (m < 12 ? `${m}个月` : `${Math.floor(m/12)}岁${m%12 ? m%12+'个月' : ''}`);
    return { month: m, label, items: grouped[m] };
  });
});

// --- Utils ---
const getTypeName = (type) => MILESTONE_TYPES.find(i => i.id === type)?.name || type;
const getTypeIcon = (type) => ({
  vaccine: "/static/icons/vaccine.svg",
  checkup: "/static/icons/medical.svg",
  growth: "/static/icons/ruler.svg",
  moment: "/static/icons/star.svg",
  daily: "/static/icons/note.svg",
}[type] || "/static/icons/note.svg");
const babyAge = (date) => babyStore.currentBaby?.birthday ? calculateAgeAtDate(babyStore.currentBaby.birthday, date) : "";
const addMilestone = () => uni.navigateTo({ url: "/pages/milestone/add" });
const editMilestone = (id) => uni.navigateTo({ url: `/pages/milestone/add?id=${id}` });

onShow(() => milestoneStore.loadMilestones());

// 监听首页疫苗入口事件
const onSwitchView = (view) => {
  if (view === 'vaccine') viewMode.value = 'vaccine';
};
uni.$on('switchMilestoneView', onSwitchView);
onUnmounted(() => {
  uni.$off('switchMilestoneView', onSwitchView);
});
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #FDF4F7;
  padding: 0 32rpx 180rpx;
  font-family: -apple-system, system-ui, sans-serif;
}

/* --- Controls --- */
.controls { padding: 40rpx 0 20rpx; }
.view-switch-box { display: flex; align-items: center; gap: 20rpx; margin-bottom: 24rpx; }
.switch-track {
  flex: 1; position: relative; height: 84rpx; background: rgba(255,255,255,0.7);
  backdrop-filter: blur(20px); border-radius: 42rpx; display: flex; padding: 6rpx;
  border: 1rpx solid rgba(255,255,255,0.5);
}
.switch-indicator {
  position: absolute; width: calc(33.33% - 8rpx); height: calc(100% - 12rpx);
  background: #FFF; border-radius: 36rpx; box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.06);
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  &.pos-0 { transform: translateX(0); }
  &.pos-1 { transform: translateX(100%); }
  &.pos-2 { transform: translateX(200%); }
}
.switch-btn {
  flex: 1; z-index: 1; display: flex; align-items: center; justify-content: center;
  text { font-size: 26rpx; font-weight: 800; color: #6B7280; }
}
.sort-btn {
  width: 84rpx; height: 84rpx; background: #FFF; border-radius: 42rpx;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.03);
  .sort-icon { width: 36rpx; height: 36rpx; opacity: 0.6; }
}

.filter-scroll { margin-bottom: 20rpx; white-space: nowrap; }
.filter-row { display: inline-flex; gap: 14rpx; }
.filter-chip {
  padding: 8rpx 24rpx 8rpx 8rpx; background: rgba(255,255,255,0.9); border-radius: 40rpx;
  display: flex; align-items: center; gap: 10rpx;
  border: 2rpx solid rgba(0,0,0,0.04);
  transition: all 0.25s;
  &.no-icon { padding: 8rpx 24rpx; }
  &.active {
    background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%);
    border-color: transparent;
    box-shadow: 0 4rpx 16rpx rgba(255,107,157,0.3);
    .chip-icon-box { background: rgba(255,255,255,0.3); }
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
.filter-chip.sort-mode {
  border: 2rpx dashed #FFB0CC; background: #FFF5F8;
  animation: sortWiggle 0.4s ease-in-out infinite alternate;
}
.filter-chip.sort-picked {
  border: 2rpx solid #FF6B9D; background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%);
  animation: none;
  .chip-icon-box { background: rgba(255,255,255,0.3); }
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

/* Vaccine Sub-tabs */
.vaccine-sub-tabs {
  display: flex; gap: 8rpx; background: rgba(255,255,255,0.5); border-radius: 32rpx;
  padding: 6rpx; margin-bottom: 32rpx;
}
.sub-tab {
  flex: 1; text-align: center; padding: 18rpx 0; border-radius: 28rpx;
  transition: all 0.25s;
  text { font-size: 26rpx; font-weight: 700; color: #9CA3AF; }
  &.active {
    background: #FFF; box-shadow: 0 4rpx 12rpx rgba(0,0,0,0.04);
    text { color: #EC7699; }
  }
}

/* ============ Timeline View ============ */
.milestone-card-item { display: flex; gap: 24rpx; }
.item-visual { width: 80rpx; display: flex; flex-direction: column; align-items: center; flex-shrink: 0; }
.date-side {
  display: flex; flex-direction: column; align-items: center; padding-top: 10rpx;
  .day { font-size: 36rpx; font-weight: 900; color: #111827; }
  .month { font-size: 20rpx; font-weight: 700; color: #9CA3AF; }
}
.line-rail { flex: 1; display: flex; flex-direction: column; align-items: center; padding-top: 12rpx; }
.dot {
  width: 14rpx; height: 14rpx; border-radius: 7rpx; background: #D1D5DB; margin-bottom: 8rpx;
  &.vaccine { background: #EC7699; box-shadow: 0 0 10rpx rgba(236,118,153,0.5); }
  &.growth { background: #10B981; } &.checkup { background: #3B82F6; }
  &.moment { background: #F59E0B; box-shadow: 0 0 10rpx rgba(245,158,11,0.5); }
  &.daily { background: #8B5CF6; }
}
.line { width: 2rpx; flex: 1; background: rgba(236,118,153,0.1); }

.tl-card {
  flex: 1; background: rgba(255,255,255,0.72); backdrop-filter: blur(20px);
  border-radius: 40rpx; padding: 32rpx; margin-bottom: 40rpx;
  border: 1rpx solid rgba(255,255,255,0.5); &:active { transform: scale(0.97); }
}
.card-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16rpx; }
.card-title { font-size: 32rpx; font-weight: 800; color: #111827; flex: 1; margin-right: 16rpx; }
.card-right-info { flex-shrink: 0; display: flex; flex-direction: column; align-items: flex-end; gap: 8rpx; }
.tag-row { display: flex; gap: 8rpx; }
.type-tag {
  font-size: 20rpx; padding: 6rpx 16rpx; border-radius: 20rpx; font-weight: 700;
  background: #F3F4F6; color: #6B7280; border: 1rpx solid transparent;
  &.vaccine { background: #FFF1F2; color: #E11D48; border-color: #FECDD3; }
  &.growth { background: #ECFDF5; color: #059669; border-color: #A7F3D0; }
  &.checkup { background: #EFF6FF; color: #2563EB; border-color: #BFDBFE; }
  &.moment { background: #FFFBEB; color: #D97706; border-color: #FDE68A; }
  &.daily { background: #F5F3FF; color: #7C3AED; border-color: #DDD6FE; }
}
.dose-tag { font-size: 20rpx; padding: 6rpx 16rpx; border-radius: 20rpx; font-weight: 700; background: #FDF2F8; color: #EC7699; border: 1rpx solid #FBCFE8; }
.age-label { font-size: 22rpx; color: #9CA3AF; font-weight: 600; }
.card-body-text { font-size: 26rpx; color: #4B5563; line-height: 1.6; margin-bottom: 16rpx; display: block; }
.stats-row { display: flex; gap: 16rpx; margin-bottom: 16rpx; }
.stat-pill {
  flex: 1; padding: 16rpx 24rpx; border-radius: 20rpx; display: flex; flex-direction: column;
  .label { font-size: 18rpx; font-weight: 700; opacity: 0.6; } .val { font-size: 30rpx; font-weight: 900; } .unit { font-size: 20rpx; font-weight: 500; }
  &.blue { background: #EFF6FF; color: #2563EB; } &.green { background: #ECFDF5; color: #059669; }
}
.card-images { display: flex; gap: 12rpx; }
.thumb { width: calc(33.33% - 8rpx); height: 160rpx; border-radius: 16rpx; background: #F3F4F6; }

/* ============ Age View ============ */
.age-sticky-header { padding: 32rpx 0 20rpx; display: flex; align-items: baseline; gap: 16rpx; }
.age-title { font-size: 40rpx; font-weight: 900; color: #111827; }
.age-count { font-size: 24rpx; color: #9CA3AF; font-weight: 600; }
.group-cards { display: flex; flex-direction: column; gap: 16rpx; }
.mini-card {
  background: #FFF; border-radius: 28rpx; padding: 28rpx 32rpx;
  display: flex; align-items: center; gap: 24rpx;
}
.mini-icon-box {
  width: 72rpx; height: 72rpx; border-radius: 20rpx; display: flex; align-items: center; justify-content: center;
  &.vaccine { background: #FFF1F2; } &.growth { background: #ECFDF5; } &.checkup { background: #EFF6FF; }
  &.moment { background: #FFF7ED; } &.daily { background: #F5F3FF; }
}
.mini-icon { width: 32rpx; height: 32rpx; }
.mini-content { flex: 1; }
.mini-title { font-size: 28rpx; font-weight: 800; color: #1F2937; }
.mini-date { font-size: 22rpx; color: #9CA3AF; font-weight: 500; display: block; margin-top: 4rpx; }
.mini-arrow { width: 24rpx; height: 24rpx; opacity: 0.15; }

/* ============ 美柚风格 · 接种时间表 ============ */
.meiyou-header {
  display: flex; align-items: center; padding: 20rpx 0 16rpx; position: relative;
}
.mh-col { &.left { flex: 1; text-align: right; padding-right: 28rpx; } &.center { width: 100rpx; display: flex; justify-content: center; } &.right { flex: 1; text-align: left; padding-left: 28rpx; } }
.mh-icon { width: 36rpx; height: 36rpx; opacity: 0.5; }
.mh-label {
  font-size: 28rpx; font-weight: 900; padding: 8rpx 28rpx; border-radius: 24rpx;
  &.free-label { background: linear-gradient(135deg, #DBEAFE, #BFDBFE); color: #1D4ED8; }
  &.paid-label { background: linear-gradient(135deg, #FCE7F3, #FBCFE8); color: #BE185D; }
}
.mh-divider {
  height: 1rpx; background: linear-gradient(90deg, transparent 10%, #E5E7EB 50%, transparent 90%);
  margin-bottom: 24rpx;
}

.meiyou-timeline { position: relative; padding-bottom: 60rpx; }
.center-rail {
  position: absolute; left: 50%; top: 0; bottom: 0;
  width: 6rpx; background: linear-gradient(180deg, #E8D5E0 0%, #D4B5C8 50%, #E8D5E0 100%);
  transform: translateX(-50%); z-index: 0; border-radius: 3rpx;
}

.tl-row {
  display: flex; align-items: flex-start; position: relative;
  min-height: 120rpx; margin-bottom: 16rpx;
  border-radius: 16rpx; transition: background 0.3s;
}
.tl-row-current {
  background: rgba(236, 118, 153, 0.04);
  border-left: 4rpx solid #EC7699;
  border-radius: 0 16rpx 16rpx 0;
  padding-left: 4rpx;
}
.tl-col {
  &.left {
    flex: 1; display: flex; flex-direction: column; align-items: flex-end;
    gap: 12rpx; padding-right: 28rpx; padding-top: 8rpx;
  }
  &.center {
    width: 100rpx; display: flex; flex-direction: column; align-items: center;
    flex-shrink: 0; z-index: 2;
  }
  &.right {
    flex: 1; display: flex; flex-direction: column; align-items: flex-start;
    gap: 12rpx; padding-left: 28rpx; padding-top: 8rpx;
  }
}

.tl-node {
  width: 92rpx; min-height: 92rpx; border-radius: 46rpx;
  background: #FFF; border: 4rpx solid #E5E7EB;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.04); position: relative;
  &.done {
    border-color: transparent;
    background: linear-gradient(135deg, #10B981, #34D399);
    box-shadow: 0 6rpx 20rpx rgba(16, 185, 129, 0.25);
    .node-label { color: #FFF; }
  }
  &.current {
    border-color: transparent;
    background: linear-gradient(135deg, #EC7699, #F9A8D4);
    box-shadow: 0 0 0 8rpx rgba(236,118,153,0.12), 0 6rpx 20rpx rgba(236,118,153,0.2);
    animation: pulse-glow 2s ease-in-out infinite;
    .node-label { color: #FFF; }
  }
}
.node-label { font-size: 20rpx; font-weight: 900; color: #6B7280; text-align: center; line-height: 1.2; }

@keyframes pulse-glow {
  0%, 100% { box-shadow: 0 0 0 0 rgba(236,118,153,0.3), 0 6rpx 20rpx rgba(236,118,153,0.2); }
  50% { box-shadow: 0 0 0 12rpx rgba(236,118,153,0), 0 6rpx 20rpx rgba(236,118,153,0.2); }
}

.vaccine-pill {
  display: flex; align-items: center; gap: 8rpx;
  padding: 12rpx 20rpx; border-radius: 20rpx;
  max-width: 100%; transition: transform 0.15s;
  &:active { transform: scale(0.95); }
  &.free {
    background: #EFF6FF; border: 1rpx solid #DBEAFE;
    box-shadow: 0 2rpx 8rpx rgba(59, 130, 246, 0.08);
    .pill-name { color: #1E40AF; } .pill-dose { color: #60A5FA; }
  }
  &.paid {
    background: #FFF1F2; border: 1rpx solid #FECDD3;
    box-shadow: 0 2rpx 8rpx rgba(236, 118, 153, 0.08);
    .pill-name { color: #9F1239; } .pill-dose { color: #FB7185; }
  }
  &.completed {
    opacity: 0.55;
    .pill-name { text-decoration: line-through; }
  }
}
.pill-main { display: flex; flex-direction: column; gap: 2rpx; flex: 1; min-width: 0; }
.pill-name {
  font-size: 22rpx; font-weight: 800; overflow: hidden;
  white-space: nowrap; text-overflow: ellipsis;
}
.pill-dose { font-size: 18rpx; font-weight: 700; }
.pill-check-svg {
  width: 28rpx; height: 28rpx; flex-shrink: 0;
}

/* ============ Records Sort Bar ============ */
.records-sort-bar {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 28rpx; padding: 0 8rpx;
}
.records-sort-label { font-size: 26rpx; color: #9CA3AF; font-weight: 600; }
.records-sort-toggle {
  padding: 10rpx 28rpx; background: rgba(255,255,255,0.8); border-radius: 28rpx;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.03);
  text { font-size: 24rpx; font-weight: 800; color: #6B7280; }
  &:active { transform: scale(0.95); }
}

/* ============ Vaccine By-Type (美柚风格) ============ */
.vcard {
  background: rgba(255,255,255,0.82); backdrop-filter: blur(16px);
  border-radius: 32rpx; margin-bottom: 28rpx;
  padding: 36rpx 32rpx;
  box-shadow: 0 4rpx 24rpx rgba(244, 114, 182, 0.06);
  border: 1rpx solid rgba(255,255,255,0.6);
}
.vcard-header {
  display: flex; align-items: center; gap: 16rpx; margin-bottom: 32rpx;
  padding-bottom: 24rpx; border-bottom: 1rpx solid rgba(244, 114, 182, 0.08);
}
.vcard-type-tag {
  font-size: 20rpx; font-weight: 800; padding: 6rpx 18rpx; border-radius: 20rpx;
  border: 1rpx solid; flex-shrink: 0;
  &.free { color: #10B981; border-color: #A7F3D0; background: #ECFDF5; }
  &.paid { color: #F59E0B; border-color: #FDE68A; background: #FFFBEB; }
}
.vcard-name { font-size: 34rpx; font-weight: 800; color: #374151; }

.vcard-dose {
  display: flex; justify-content: space-between; align-items: center;
  padding: 24rpx 0; border-bottom: 1rpx solid rgba(244, 114, 182, 0.06);
  &:last-child { border-bottom: none; padding-bottom: 0; }
}
.dose-left { flex: 1; }
.dose-title { font-size: 28rpx; font-weight: 700; color: #374151; display: block; margin-bottom: 8rpx; }
.dose-info { display: flex; align-items: center; gap: 12rpx; flex-wrap: wrap; }
.dose-date { font-size: 24rpx; color: #6B7280; font-weight: 600; }
.dose-age { font-size: 24rpx; color: #9CA3AF; font-weight: 500; }
.pending-text { color: #D1D5DB; font-weight: 500; }

.dose-right { flex-shrink: 0; display: flex; flex-direction: column; align-items: flex-end; gap: 10rpx; margin-left: 20rpx; }
.dose-status-box { display: flex; flex-direction: column; align-items: flex-end; gap: 10rpx; }
.badge-done {
  padding: 8rpx 24rpx; border-radius: 28rpx;
  background: #ECFDF5; border: 1rpx solid #A7F3D0;
  text { font-size: 22rpx; font-weight: 700; color: #059669; }
}
.badge-pending {
  padding: 8rpx 24rpx; border-radius: 28rpx;
  background: linear-gradient(135deg, #FF6B9D, #FFA5C0);
  box-shadow: 0 4rpx 16rpx rgba(244, 114, 182, 0.25);
  text { font-size: 22rpx; font-weight: 700; color: #FFF; }
}
.action-link { font-size: 22rpx; color: #FF6B9D; font-weight: 600; }

/* FAB */
.fab-btn {
  position: fixed; right: 40rpx; bottom: 200rpx; width: 112rpx; height: 112rpx;
  background: linear-gradient(135deg, #FF6B9D, #FFA5C0); border-radius: 56rpx;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 12rpx 36rpx rgba(236,118,153,0.35); z-index: 100;
  &:active { transform: scale(0.9); }
}
.fab-icon { width: 44rpx; height: 44rpx; filter: brightness(0) invert(1); }

.empty-state { padding: 120rpx 0; display: flex; flex-direction: column; align-items: center; gap: 24rpx; opacity: 0.3; text { font-size: 28rpx; font-weight: 600; } }
.empty-icon { width: 120rpx; height: 120rpx; }
</style>
