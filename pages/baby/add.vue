<template>
  <view class="page">
    <view class="form-card">
      <!-- 姓名 -->
      <view class="form-group">
        <text class="form-label">姓名</text>
        <input v-model="name" placeholder="宝宝的名字" class="form-input" />
      </view>

      <!-- 性别 -->
      <view class="form-group">
        <text class="form-label">性别</text>
        <view class="gender-row">
          <view
            class="gender-btn"
            :class="{ active: gender === 1, boy: gender === 1 }"
            @click="gender = 1"
          >
            <image src="/static/icons/baby-boy.svg" class="gender-icon" />
            <text>男宝</text>
          </view>
          <view
            class="gender-btn"
            :class="{ active: gender === 0, girl: gender === 0 }"
            @click="gender = 0"
          >
            <image src="/static/icons/baby-girl.svg" class="gender-icon" />
            <text>女宝</text>
          </view>
        </view>
      </view>

      <!-- 生日 -->
      <view class="form-group">
        <text class="form-label">生日</text>
        <picker mode="date" :value="birthday" :start="'2010-01-01'" :end="today" @change="onDateChange">
          <view class="form-input picker">
            <text :class="{ placeholder: !birthday }">{{
              birthday || "请选择生日"
            }}</text>
            <image src="/static/icons/arrow-right.svg" class="picker-arrow" />
          </view>
        </picker>
      </view>

      <!-- 头像 -->
      <view class="form-group">
        <text class="form-label">头像</text>
        <view class="avatar-grid">
          <view
            v-for="(a, idx) in avatarList"
            :key="idx"
            class="avatar-option"
            :class="{ active: avatar === a }"
            @click="avatar = a"
          >
            <image :src="a" class="avatar-img" mode="aspectFill" />
          </view>
        </view>
      </view>
    </view>

    <view class="submit-btn" :class="{ disabled: submitting }" @click="submit">
      <text>{{ isEdit ? "更新" : "保存" }}</text>
    </view>

    <view v-if="isEdit" class="delete-btn" @click="deleteBaby">
      <image src="/static/icons/trash.svg" class="delete-icon" />
      <text>删除宝宝</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { useBabyStore } from "@/stores/baby";

const BOY_AVATARS = [
  "/static/avatars/boy/star.png",
  "/static/avatars/boy/sprout.png",
  "/static/avatars/boy/sun.png",
  "/static/avatars/boy/ocean.png",
  "/static/avatars/boy/rocket.png",
];
const GIRL_AVATARS = [
  "/static/avatars/girl/cherry.png",
  "/static/avatars/girl/crown.png",
  "/static/avatars/girl/butterfly.png",
  "/static/avatars/girl/flower.png",
  "/static/avatars/girl/ribbon.png",
];

const babyStore = useBabyStore();
const editId = ref("");
const isEdit = computed(() => !!editId.value);
const submitting = ref(false);
const today = new Date().toISOString().split("T")[0];
const name = ref("");
const gender = ref(1);
const birthday = ref("");
const avatarList = computed(() =>
  gender.value === 1 ? BOY_AVATARS : GIRL_AVATARS,
);
const avatar = ref(BOY_AVATARS[Math.floor(Math.random() * BOY_AVATARS.length)]);

onLoad((query) => {
  if (query.id) {
    editId.value = query.id;
    const baby = babyStore.babies.find((b) => b._id === query.id);
    if (baby) {
      name.value = baby.name;
      gender.value = baby.gender;
      birthday.value = baby.birthday;
      avatar.value = baby.avatar || "";
      uni.setNavigationBarTitle({ title: "编辑宝宝" });
    }
  }
});

watch(gender, (g) => {
  const list = g === 1 ? BOY_AVATARS : GIRL_AVATARS;
  if (!list.includes(avatar.value))
    avatar.value = list[Math.floor(Math.random() * list.length)];
});

const onDateChange = (e) => {
  birthday.value = e.detail.value;
};

const submit = async () => {
  if (submitting.value) return;
  if (!name.value || !birthday.value) {
    uni.showToast({ title: "请填写姓名和生日", icon: "none" });
    return;
  }
  submitting.value = true;
  uni.showLoading({ title: "保存中..." });
  try {
    const data = {
      name: name.value,
      gender: gender.value,
      birthday: birthday.value,
      avatar: avatar.value,
    };
    if (isEdit.value) {
      await babyStore.updateBaby(editId.value, data);
      uni.showToast({ title: "更新成功", icon: "success" });
    } else {
      await babyStore.addBaby(data);
      uni.showToast({ title: "添加成功", icon: "success" });
    }
    setTimeout(() => uni.navigateBack(), 1500);
  } catch (e) {
    uni.showToast({
      title: isEdit.value ? "更新失败" : "添加失败",
      icon: "none",
    });
  } finally {
    uni.hideLoading();
    submitting.value = false;
  }
};

const deleteBaby = () => {
  uni.showModal({
    title: "确认删除",
    content: `确定要删除"${name.value}"吗？相关数据将无法恢复。`,
    confirmColor: "#FF4D4F",
    success: async (res) => {
      if (res.confirm) {
        uni.showLoading({ title: "删除中..." });
        try {
          await babyStore.deleteBaby(editId.value);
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
.form-card {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  border-radius: 24rpx;
  padding: 28rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 20rpx rgba(244, 114, 182, 0.06);
  border: 1rpx solid rgba(255, 255, 255, 0.5);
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
.form-input {
  height: 80rpx;
  background: rgba(248, 250, 252, 0.8);
  border-radius: 16rpx;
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
.placeholder {
  color: #d1d5db;
}
.picker-arrow {
  width: 20rpx;
  height: 20rpx;
  opacity: 0.3;
}

/* --- Gender --- */
.gender-row {
  display: flex;
  gap: 16rpx;
}
.gender-btn {
  flex: 1;
  height: 80rpx;
  background: rgba(248, 250, 252, 0.8);
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  font-size: 28rpx;
  color: #6b7280;
  font-weight: 500;
  border: 2rpx solid transparent;
  transition: all 200ms;
  &.active.boy {
    background: linear-gradient(
      135deg,
      rgba(59, 130, 246, 0.1),
      rgba(96, 165, 250, 0.15)
    );
    color: #3b82f6;
    border-color: rgba(59, 130, 246, 0.3);
  }
  &.active.girl {
    background: linear-gradient(
      135deg,
      rgba(244, 114, 182, 0.1),
      rgba(236, 72, 153, 0.15)
    );
    color: #ec4899;
    border-color: rgba(244, 114, 182, 0.3);
  }
}
.gender-icon {
  width: 32rpx;
  height: 32rpx;
}

/* --- Avatar --- */
.avatar-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}
.avatar-option {
  width: 112rpx;
  height: 112rpx;
  border-radius: 56rpx;
  overflow: hidden;
  border: 4rpx solid transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(248, 250, 252, 0.8);
  transition: all 200ms;
  &.active {
    border-color: #FFA5C0;
    box-shadow:
      0 0 0 4rpx rgba(244, 114, 182, 0.2),
      0 4rpx 12rpx rgba(244, 114, 182, 0.15);
  }
}
.avatar-img {
  width: 112rpx;
  height: 112rpx;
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
