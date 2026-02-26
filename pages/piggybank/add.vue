<template>
  <view class="page">
    <!-- 收入/支出切换 -->
    <view class="type-switch">
      <view class="type-track">
        <view
          class="type-indicator"
          :class="{ right: type === 'expense' }"
        ></view>
        <view class="type-btn" @click="type = 'income'">
          <image src="/static/icons/coin-in.svg" class="type-icon" />
          <text>收入</text>
        </view>
        <view class="type-btn" @click="type = 'expense'">
          <image src="/static/icons/coin-out.svg" class="type-icon" />
          <text>支出</text>
        </view>
      </view>
    </view>

    <!-- 表单 -->
    <view class="form-card">
      <!-- 事件选择 -->
      <view class="form-group">
        <text class="form-label">事件（可选）</text>
        <scroll-view scroll-x class="chip-scroll">
          <view class="chip-row">
            <view
              v-for="ev in events"
              :key="ev.id"
              class="chip"
              :class="{ active: selectedEvent === ev.id }"
              @click="selectEvent(ev)"
            >
              <image :src="ev.svgIcon" class="chip-icon" />
              <text>{{ ev.name }}</text>
            </view>
          </view>
        </scroll-view>
      </view>

      <!-- 金额 -->
      <view class="form-group">
        <text class="form-label">金额</text>
        <view class="amount-input-wrap">
          <text class="amount-prefix">¥</text>
          <input
            v-model="amount"
            type="digit"
            placeholder="0.00"
            class="amount-input"
          />
        </view>
      </view>

      <!-- 来源 -->
      <view class="form-group">
        <text class="form-label">来源</text>
        <view class="chip-grid">
          <view
            v-for="s in sources"
            :key="s.id"
            class="chip"
            :class="{ active: source === s.id }"
            @click="source = s.id"
          >
            <image :src="s.svgIcon" class="chip-icon" />
            <text>{{ s.name }}</text>
          </view>
        </view>
      </view>

      <!-- 标题 -->
      <view class="form-group">
        <text class="form-label">标题</text>
        <input
          v-model="title"
          placeholder="例如：奶奶给的压岁钱"
          class="form-input"
        />
      </view>

      <!-- 备注 -->
      <view class="form-group">
        <text class="form-label">备注</text>
        <input
          v-model="remark"
          placeholder="添加备注（可选）"
          class="form-input"
        />
      </view>

      <!-- 日期 -->
      <view class="form-group">
        <text class="form-label">日期</text>
        <picker
          mode="date"
          :value="date"
          :end="today"
          @change="(e) => (date = e.detail.value)"
        >
          <view class="form-input picker">
            <text>{{ date }}</text>
            <image src="/static/icons/arrow-right.svg" class="picker-arrow" />
          </view>
        </picker>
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
import { usePiggyBankStore } from "@/stores/piggyBank";
import { PIGGYBANK_SOURCES, PIGGYBANK_EVENTS } from "@/utils/constants";

const piggyBankStore = usePiggyBankStore();

const type = ref("income");
const amount = ref("");
const source = ref("lucky_money");
const title = ref("");
const remark = ref("");
const date = ref(new Date().toISOString().split("T")[0]);
const sources = ref(PIGGYBANK_SOURCES);
const events = ref(PIGGYBANK_EVENTS);
const selectedEvent = ref("");
const editId = ref("");
const isEdit = computed(() => !!editId.value);
const submitting = ref(false);
const today = new Date().toISOString().split("T")[0];

const selectEvent = (ev) => {
  if (selectedEvent.value === ev.id) {
    selectedEvent.value = "";
    return;
  }
  selectedEvent.value = ev.id;
  source.value = ev.defaultSource;
  if (!title.value) title.value = ev.name;
};

onLoad((options) => {
  if (options && options.id) {
    editId.value = options.id;
    const item = piggyBankStore.records.find((r) => r._id === options.id);
    if (item) {
      type.value = item.type || "income";
      amount.value = String(item.amount);
      source.value = item.source || "lucky_money";
      title.value = item.title || "";
      remark.value = item.remark || "";
      date.value = item.date || new Date().toISOString().split("T")[0];
      selectedEvent.value = item.event || "";
      uni.setNavigationBarTitle({ title: "编辑记录" });
    }
  } else if (options && options.type) {
    type.value = options.type;
  }
});

const submit = async () => {
  if (submitting.value) return;
  if (!amount.value) {
    uni.showToast({ title: "请输入金额", icon: "none" });
    return;
  }
  submitting.value = true;
  uni.showLoading({ title: "保存中..." });
  try {
    const data = {
      type: type.value,
      amount: parseFloat(amount.value),
      source: source.value,
      title:
        title.value ||
        sources.value.find((s) => s.id === source.value)?.name ||
        "",
      remark: remark.value,
      date: date.value,
      event: selectedEvent.value || undefined,
    };
    if (isEdit.value) {
      await piggyBankStore.updateRecord(editId.value, data);
      uni.showToast({ title: "更新成功", icon: "success" });
    } else {
      await piggyBankStore.addRecord(data);
      uni.showToast({ title: "保存成功", icon: "success" });
    }
    setTimeout(() => uni.navigateBack(), 1500);
  } catch (e) {
    uni.showToast({ title: "保存失败", icon: "none" });
  } finally {
    uni.hideLoading();
    submitting.value = false;
  }
};

const deleteRecord = () => {
  uni.showModal({
    title: "确认删除",
    content: "确定要删除这条记录吗？",
    confirmColor: "#FF4D4F",
    success: async (res) => {
      if (res.confirm) {
        uni.showLoading({ title: "删除中..." });
        try {
          await piggyBankStore.deleteRecord(editId.value);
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

/* --- Type Switch --- */
.type-switch {
  display: flex;
  justify-content: center;
  margin-bottom: 24rpx;
}
.type-track {
  position: relative;
  display: flex;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 28rpx;
  padding: 6rpx;
  width: 360rpx;
  backdrop-filter: blur(8px);
  box-shadow: 0 2rpx 12rpx rgba(244, 114, 182, 0.08);
}
.type-indicator {
  position: absolute;
  left: 6rpx;
  top: 6rpx;
  width: calc(50% - 6rpx);
  height: calc(100% - 12rpx);
  background: linear-gradient(135deg, #059669, #34d399);
  border-radius: 22rpx;
  transition: all 300ms cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4rpx 16rpx rgba(5, 150, 105, 0.3);
  &.right {
    transform: translateX(100%);
    background: linear-gradient(135deg, #E11D48, #FFA5C0);
    box-shadow: 0 4rpx 16rpx rgba(225, 29, 72, 0.3);
  }
}
.type-btn {
  flex: 1;
  text-align: center;
  padding: 14rpx 0;
  font-size: 28rpx;
  font-weight: 600;
  color: #9ca3af;
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
}
.type-icon {
  width: 28rpx;
  height: 28rpx;
}
.type-track .type-btn:first-of-type {
  color: #fff;
}
.type-indicator.right ~ .type-btn:first-of-type {
  color: #9ca3af;
}
.type-indicator.right ~ .type-btn:last-of-type {
  color: #fff;
}

/* --- Form Card --- */
.form-card {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  border-radius: 24rpx;
  padding: 28rpx;
  box-shadow: 0 4rpx 20rpx rgba(244, 114, 182, 0.06);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
  margin-bottom: 24rpx;
}
.form-group {
  margin-bottom: 28rpx;
  &:last-child {
    margin-bottom: 0;
  }
}
.form-label {
  font-size: 26rpx;
  color: #6b7280;
  font-weight: 600;
  margin-bottom: 12rpx;
  display: block;
}

/* --- Amount Input --- */
.amount-input-wrap {
  display: flex;
  align-items: center;
  background: rgba(248, 250, 252, 0.8);
  border-radius: 16rpx;
  padding: 0 24rpx;
  height: 96rpx;
  border: 2rpx solid rgba(244, 114, 182, 0.1);
}
.amount-prefix {
  font-size: 40rpx;
  font-weight: 700;
  color: #FFA5C0;
  margin-right: 8rpx;
}
.amount-input {
  flex: 1;
  font-size: 40rpx;
  font-weight: 700;
  color: #1f2937;
  height: 96rpx;
}

/* --- Form Input --- */
.form-input {
  height: 80rpx;
  background: rgba(248, 250, 252, 0.8);
  border-radius: 14rpx;
  padding: 0 24rpx;
  font-size: 28rpx;
  color: #1f2937;
  border: 1rpx solid rgba(244, 114, 182, 0.06);
  &.picker {
    display: flex;
    align-items: center;
    justify-content: space-between;
    line-height: 80rpx;
  }
}
.picker-arrow {
  width: 20rpx;
  height: 20rpx;
  opacity: 0.3;
}

/* --- Chips --- */
.chip-scroll {
  white-space: nowrap;
}
.chip-row {
  display: inline-flex;
  gap: 12rpx;
  padding: 4rpx 0;
}
.chip-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 6rpx;
  padding: 12rpx 20rpx;
  background: rgba(248, 250, 252, 0.9);
  border-radius: 20rpx;
  font-size: 26rpx;
  color: #4b5563;
  border: 1rpx solid rgba(244, 114, 182, 0.06);
  white-space: nowrap;
  transition: all 200ms;
  &.active {
    background: linear-gradient(
      135deg,
      rgba(255, 107, 157, 0.12),
      rgba(244, 114, 182, 0.15)
    );
    color: #E11D48;
    border-color: rgba(244, 114, 182, 0.3);
    box-shadow: 0 2rpx 8rpx rgba(244, 114, 182, 0.1);
  }
}
.chip-icon {
  width: 28rpx;
  height: 28rpx;
}

/* --- Submit & Delete --- */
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
</style>
