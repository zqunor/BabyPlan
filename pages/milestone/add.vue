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
            @click="onTypeChange(t.id)"
          >
            <image
              :src="t.svgIcon || '/static/icons/note.svg'"
              class="type-svg"
            />
            <text class="type-name">{{ t.name }}</text>
          </view>
        </view>
      </view>

      <!-- 疫苗专用选择 -->
      <view v-if="milestoneType === 'vaccine'" class="vaccine-special-items">
        <view class="form-item">
          <text class="form-label">疫苗名称</text>
          <picker
            mode="selector"
            :range="VACCINE_LIST"
            range-key="name"
            @change="onVaccineChange"
          >
            <view class="form-input picker" :class="{ placeholder: !vaccineName }">
              {{ vaccineName || "点击选择疫苗" }}
            </view>
          </picker>
        </view>

        <view class="form-item">
          <text class="form-label">接种针数</text>
          <picker
            mode="selector"
            :range="doseOptions"
            @change="onDoseChange"
          >
            <view class="form-input picker" :class="{ placeholder: !doseNum }">
              {{ doseNum ? `第 ${doseNum} 针` : "选择针数" }}
            </view>
          </picker>
        </view>
      </view>

      <view class="form-item">
        <text class="form-label">标题</text>
        <input v-model="title" placeholder="记录标题" class="form-input" />
      </view>

      <view class="form-item">
        <text class="form-label">内容</text>
        <textarea
          v-model="content"
          placeholder="详细描述..."
          class="form-textarea"
        />
      </view>

      <view class="form-item">
        <text class="form-label">日期</text>
        <picker
          mode="date"
          :value="date"
          :end="today"
          @change="(e) => (date = e.detail.value)"
        >
          <view class="form-input picker">{{ date }}</view>
        </picker>
      </view>

      <view v-if="milestoneType === 'growth'" class="form-item">
        <text class="form-label">身高体重</text>
        <view class="growth-row">
          <input
            v-model="height"
            type="digit"
            placeholder="身高cm"
            class="form-input short"
          />
          <input
            v-model="weight"
            type="digit"
            placeholder="体重kg"
            class="form-input short"
          />
        </view>
      </view>

      <view class="form-item">
        <text class="form-label">照片</text>
        <view class="image-grid">
          <image
            v-for="(img, idx) in images"
            :key="idx"
            :src="img"
            class="image-item"
            @click="previewImage(idx)"
          />
          <view v-if="images.length < 9" class="image-add" @click="chooseImage">
            <image src="/static/icons/plus.svg" class="add-icon" />
          </view>
        </view>
      </view>

      <view class="form-item">
        <text class="form-label">关联支出</text>
        <view class="link-selector" @click="showExpenseModal = true">
          <text v-if="linkedExpenses.length"
            >已选 {{ linkedExpenses.length }} 笔支出</text
          >
          <text v-else class="link-placeholder"
            >选择关联的支出记录（可选）</text
          >
        </view>
      </view>
    </view>

    <view
      v-if="showExpenseModal"
      class="modal-mask"
      @click="showExpenseModal = false"
    >
      <view class="modal-content" @click.stop>
        <text class="modal-title">选择支出记录</text>
        <view class="modal-list">
          <view v-if="sameDateExpenses.length === 0" class="modal-empty">
            <text>{{ date }} 无支出记录</text>
          </view>
          <view
            v-for="e in sameDateExpenses"
            :key="e._id"
            class="modal-item"
            :class="{ active: linkedExpenseIds.includes(e._id) }"
            @click="toggleExpense(e._id)"
          >
            <text
              >{{ getCatName(e.category) }} ¥{{ e.amount }} ({{ e.date }})</text
            >
          </view>
        </view>
        <view class="modal-confirm" @click="showExpenseModal = false"
          ><text>确定</text></view
        >
      </view>
    </view>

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
import { useMilestoneStore } from "@/stores/milestone";
import { useExpenseStore } from "@/stores/expense";
import { chooseAndUpload } from "@/api/upload";
import { MILESTONE_TYPES, EXPENSE_CATEGORIES } from "@/utils/constants";
import { VACCINE_LIST } from "@/utils/vaccines";

const milestoneStore = useMilestoneStore();
const expenseStore = useExpenseStore();

const types = ref(MILESTONE_TYPES);
const milestoneType = ref("daily");
const vaccineName = ref("");
const doseNum = ref("");
const doseOptions = ref([1, 2, 3, 4, 5, 6]);

const title = ref("");
const content = ref("");
const date = ref(new Date().toISOString().split("T")[0]);
const height = ref("");
const weight = ref("");
const images = ref([]);
const showExpenseModal = ref(false);
const linkedExpenseIds = ref([]);
const editId = ref("");
const isEdit = computed(() => !!editId.value);
const submitting = ref(false);
const today = new Date().toISOString().split("T")[0];
const linkedExpenses = computed(() => {
  return expenseStore.currentBabyExpenses.filter((e) =>
    linkedExpenseIds.value.includes(e._id),
  );
});
const sameDateExpenses = computed(() => {
  return expenseStore.currentBabyExpenses.filter(e => e.date === date.value);
});

const getCatName = (id) =>
  EXPENSE_CATEGORIES.find((c) => c.id === id)?.name || id;

const onTypeChange = (typeId) => {
  milestoneType.value = typeId;
  // If switching to vaccine and title is empty, maybe set a default or clear
  if (typeId === "vaccine" && !title.value) {
    updateVaccineTitle();
  }
};

const onVaccineChange = (e) => {
  const selectedVaccine = VACCINE_LIST[e.detail.value];
  vaccineName.value = selectedVaccine.name;
  updateVaccineTitle();
};

const onDoseChange = (e) => {
  doseNum.value = doseOptions.value[e.detail.value];
  updateVaccineTitle();
};

const updateVaccineTitle = () => {
  if (milestoneType.value === "vaccine" && vaccineName.value) {
    const doseLabel = doseNum.value ? `(第${doseNum.value}针)` : "";
    title.value = `${vaccineName.value}${doseLabel}`;
  }
};

const toggleExpense = (id) => {
  const idx = linkedExpenseIds.value.indexOf(id);
  if (idx >= 0) linkedExpenseIds.value.splice(idx, 1);
  else linkedExpenseIds.value.push(id);
};

const chooseImage = async () => {
  try {
    const urls = await chooseAndUpload(3);
    images.value.push(...urls);
  } catch (e) {
    console.error(e);
  }
};

const previewImage = (idx) => {
  uni.previewImage({ urls: images.value, current: idx });
};

onLoad((query) => {
  // 从疫苗记录页面跳转过来，预填疫苗信息
  if (query.preVaccine) {
    milestoneType.value = "vaccine";
    vaccineName.value = decodeURIComponent(query.preVaccine);
    if (query.preDose) doseNum.value = parseInt(query.preDose);
    updateVaccineTitle();
  }
  if (query.id) {
    editId.value = query.id;
    const item = milestoneStore.currentBabyMilestones.find((m) => m._id === query.id);
    if (item) {
      milestoneType.value = item.type || "daily";
      vaccineName.value = item.vaccine_name || "";
      doseNum.value = item.dose_num || "";
      title.value = item.title || "";
      content.value = item.content || "";
      date.value = item.date || new Date().toISOString().split("T")[0];
      height.value = item.height ? String(item.height) : "";
      weight.value = item.weight ? String(item.weight) : "";
      images.value = item.images ? [...item.images] : [];
      linkedExpenseIds.value = item.linked_expense_ids
        ? [...item.linked_expense_ids]
        : [];
      uni.setNavigationBarTitle({ title: "编辑记录" });
    }
  }
});

const submit = async () => {
  if (submitting.value) return;
  if (!title.value) {
    uni.showToast({ title: "请输入标题", icon: "none" });
    return;
  }
  submitting.value = true;
  uni.showLoading({ title: "保存中..." });
  try {
    const data = {
      type: milestoneType.value,
      title: title.value,
      content: content.value,
      date: date.value,
      images: images.value,
      linked_expense_ids: linkedExpenseIds.value.length
        ? linkedExpenseIds.value
        : undefined,
    };
    if (milestoneType.value === "vaccine") {
      if (vaccineName.value) data.vaccine_name = vaccineName.value;
      if (doseNum.value) data.dose_num = parseInt(doseNum.value);
    }
    if (milestoneType.value === "growth") {
      if (height.value) {
        const h = parseFloat(height.value);
        if (h < 30 || h > 200) {
          uni.showToast({ title: "身高范围：30-200cm", icon: "none" });
          submitting.value = false;
          uni.hideLoading();
          return;
        }
        data.height = h;
      }
      if (weight.value) {
        const w = parseFloat(weight.value);
        if (w < 1 || w > 50) {
          uni.showToast({ title: "体重范围：1-50kg", icon: "none" });
          submitting.value = false;
          uni.hideLoading();
          return;
        }
        data.weight = w;
      }
    }
    if (isEdit.value) {
      await milestoneStore.updateMilestone(editId.value, data);
      uni.showToast({ title: "更新成功", icon: "success" });
    } else {
      await milestoneStore.addMilestone(data);
      if (linkedExpenseIds.value.length) {
        const newM = milestoneStore.currentBabyMilestones[0];
        if (newM) {
          for (const eid of linkedExpenseIds.value) {
            await expenseStore.updateExpense(eid, {
              linked_milestone_id: newM._id,
            });
          }
        }
      }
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
    content: `确定要删除"${title.value}"吗？`,
    confirmColor: "#FF4D4F",
    success: async (res) => {
      if (res.confirm) {
        uni.showLoading({ title: "删除中..." });
        try {
          await milestoneStore.deleteMilestone(editId.value);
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
.container {
  min-height: 100vh;
  background: #f8f8f8;
  padding: 20rpx;
}
.form-section {
  background: #fff;
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.02);
}
.form-item {
  margin-bottom: 32rpx;
}
.form-label {
  font-size: 28rpx;
  font-weight: 600;
  color: #374151;
  margin-bottom: 16rpx;
  display: block;
}
.form-input {
  height: 90rpx;
  background: #f9fafb;
  border-radius: 16rpx;
  padding: 0 32rpx;
  font-size: 28rpx;
  color: #111827;
  &.picker {
    display: flex;
    align-items: center;
    color: #111827;
    &.placeholder {
      color: #9ca3af;
    }
  }
  &.short {
    flex: 1;
  }
}
.form-textarea {
  width: 100%;
  height: 240rpx;
  background: #f9fafb;
  border-radius: 16rpx;
  padding: 24rpx 32rpx;
  font-size: 28rpx;
  box-sizing: border-box;
}
.type-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}
.type-item {
  padding: 20rpx 28rpx;
  background: #f3f4f6;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;
  transition: all 0.2s ease;
  &.active {
    background: #FF6B9D;
    .type-name { color: #fff; }
    .type-svg { filter: brightness(0) invert(1); }
  }
}
.type-svg {
  width: 32rpx;
  height: 32rpx;
}
.type-name {
  font-size: 26rpx;
  color: #4b5563;
  font-weight: 600;
}
.vaccine-special-items {
  background: #fffcfd;
  border: 2rpx solid #fee2e2;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 32rpx;
}
.growth-row {
  display: flex;
  gap: 16rpx;
}
.image-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}
.image-item {
  width: 190rpx;
  height: 190rpx;
  border-radius: 16rpx;
}
.image-add {
  width: 190rpx;
  height: 190rpx;
  background: #f3f4f6;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 64rpx;
  color: #d1d5db;
}
.submit-btn {
  background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%);
  border-radius: 24rpx;
  padding: 36rpx;
  text-align: center;
  color: #fff;
  font-size: 32rpx;
  font-weight: 800;
  box-shadow: 0 10rpx 25rpx rgba(236,118,153,0.3);
  margin-top: 40rpx;
}
.delete-btn {
  border-radius: 24rpx;
  padding: 32rpx;
  text-align: center;
  color: #ef4444;
  font-size: 28rpx;
  margin-top: 24rpx;
  background: rgba(239, 68, 68, 0.05);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  font-weight: 600;
}
.delete-icon {
  width: 32rpx;
  height: 32rpx;
}
.link-selector {
  height: 90rpx;
  background: #f9fafb;
  border-radius: 16rpx;
  padding: 0 32rpx;
  display: flex;
  align-items: center;
  font-size: 28rpx;
  color: #111827;
}
.link-placeholder {
  color: #9ca3af;
}
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4rpx);
  display: flex;
  align-items: flex-end;
  z-index: 999;
}
.modal-content {
  width: 100%;
  max-height: 80vh;
  background: #fff;
  border-radius: 40rpx 40rpx 0 0;
  padding: 40rpx;
  box-sizing: border-box;
}
.modal-title {
  font-size: 34rpx;
  font-weight: 800;
  color: #111827;
  margin-bottom: 40rpx;
  display: block;
  text-align: center;
}
.modal-list {
  max-height: 55vh;
  overflow-y: auto;
}
.modal-empty {
  padding: 60rpx 0;
  text-align: center;
  font-size: 26rpx;
  color: #9ca3af;
}
.modal-item {
  padding: 32rpx;
  border-bottom: 1rpx solid #f3f4f6;
  font-size: 28rpx;
  color: #374151;
  transition: all 0.2s;
  &.active {
    color: #FF6B9D;
    background: #fff1f2;
    border-radius: 20rpx;
    font-weight: 700;
  }
}
.modal-confirm {
  margin-top: 40rpx;
  background: #111827;
  border-radius: 24rpx;
  padding: 32rpx;
  text-align: center;
  color: #fff;
  font-size: 30rpx;
  font-weight: 700;
}
</style>
