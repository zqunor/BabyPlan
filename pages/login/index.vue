<template>
  <view class="container">
    <view class="logo-section">
      <image src="/static/logo.png" class="logo-img" />
      <text class="logo-title">宝贝计划</text>
      <text class="logo-desc">记录宝宝的每一步成长</text>
    </view>

    <view class="login-section">
      <!-- #ifdef MP-WEIXIN -->
      <button class="login-btn wx-btn" :disabled="!agreed" :class="{ 'btn-disabled': !agreed }" open-type="getPhoneNumber" @getphonenumber="wxLogin">
        微信一键登录
      </button>
      <!-- #endif -->

      <!-- #ifndef MP-WEIXIN -->
      <view class="phone-form">
        <view class="form-item">
          <text class="form-label">手机号</text>
          <input v-model="phone" type="number" maxlength="11" placeholder="请输入手机号" class="form-input" />
        </view>
        <view class="form-item">
          <text class="form-label">验证码</text>
          <view class="code-row">
            <input v-model="code" type="number" maxlength="6" placeholder="请输入验证码" class="form-input" />
            <view class="code-btn" :class="{ disabled: countdown > 0 }" @click="sendCode">
              <text>{{ countdown > 0 ? countdown + 's' : '获取验证码' }}</text>
            </view>
          </view>
        </view>
        <view class="login-btn phone-btn" :class="{ 'btn-disabled': !agreed }" @click="phoneLogin">
          <text>登录</text>
        </view>
      </view>
      <!-- #endif -->

      <view class="skip-btn" @click="skipLogin">
        <text>跳过登录，本地使用</text>
      </view>

      <view class="agreement-row" @click="agreed = !agreed">
        <view class="checkbox" :class="{ checked: agreed }">
          <image v-if="agreed" src="/static/icons/check-circle.svg" class="check-icon" />
        </view>
        <text class="agreement-text">我已阅读并同意《用户协议》和《隐私政策》</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onUnmounted } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const phone = ref('')
const code = ref('')
const countdown = ref(0)
const agreed = ref(false)
let timer = null

const skipLogin = () => {
  uni.reLaunch({ url: '/pages/index/index' })
}

// 微信小程序登录
const wxLogin = async (e) => {
  if (!agreed.value) {
    uni.showToast({ title: '请先同意隐私协议', icon: 'none' })
    return
  }
  if (e.detail.errMsg !== 'getPhoneNumber:ok') return
  uni.showLoading({ title: '登录中...' })
  try {
    const [, loginRes] = await uni.login({ provider: 'weixin' })
    const res = await uniCloud.callFunction({
      name: 'uni-id-co',
      data: { method: 'loginByWeixin', params: { code: loginRes.code } }
    })
    if (res.result.code === 0) {
      userStore.setToken(res.result.token)
      userStore.setUserInfo(res.result.userInfo)
      uni.reLaunch({ url: '/pages/index/index' })
    } else {
      uni.showToast({ title: res.result.msg || '登录失败', icon: 'none' })
    }
  } catch (err) {
    uni.showToast({ title: '登录失败', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

// 发送验证码
const sendCode = async () => {
  if (countdown.value > 0) return
  if (!/^1\d{10}$/.test(phone.value)) {
    uni.showToast({ title: '请输入正确手机号', icon: 'none' })
    return
  }
  try {
    await uniCloud.callFunction({
      name: 'uni-id-co',
      data: { method: 'sendSmsCode', params: { mobile: phone.value, scene: 'login-by-sms' } }
    })
    countdown.value = 60
    timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) clearInterval(timer)
    }, 1000)
    uni.showToast({ title: '验证码已发送', icon: 'success' })
  } catch {
    uni.showToast({ title: '发送失败', icon: 'none' })
  }
}

// 手机号验证码登录
const phoneLogin = async () => {
  if (!agreed.value) {
    uni.showToast({ title: '请先同意隐私协议', icon: 'none' })
    return
  }
  if (!/^1\d{10}$/.test(phone.value)) {
    uni.showToast({ title: '请输入正确手机号', icon: 'none' })
    return
  }
  if (!code.value) {
    uni.showToast({ title: '请输入验证码', icon: 'none' })
    return
  }
  uni.showLoading({ title: '登录中...' })
  try {
    const res = await uniCloud.callFunction({
      name: 'uni-id-co',
      data: { method: 'loginBySms', params: { mobile: phone.value, code: code.value } }
    })
    if (res.result.code === 0) {
      userStore.setToken(res.result.token)
      userStore.setUserInfo(res.result.userInfo)
      uni.reLaunch({ url: '/pages/index/index' })
    } else {
      uni.showToast({ title: res.result.msg || '登录失败', icon: 'none' })
    }
  } catch {
    uni.showToast({ title: '登录失败', icon: 'none' })
  } finally {
    uni.hideLoading()
  }
}

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background: linear-gradient(180deg, #fdf2f8 0%, #fbe8f0 40%, #fde8ef 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 40rpx 0;
}

.logo-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 80rpx;
}

.logo-img {
  width: 160rpx;
  height: 160rpx;
  border-radius: 32rpx;
  margin-bottom: 20rpx;
}

.logo-title {
  font-size: 48rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 12rpx;
}

.logo-desc {
  font-size: 28rpx;
  color: #999;
}

.login-section {
  width: 100%;
}

.login-btn {
  width: 100%;
  height: 96rpx;
  border-radius: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  font-weight: bold;
  color: #FFF;
}

.wx-btn {
  background: #07C160;
  color: #FFF;
  border: none;
  &::after { border: none; }
}

.phone-btn {
  background: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%);
  margin-top: 40rpx;
}

.phone-form {
  width: 100%;
}

.form-item {
  margin-bottom: 24rpx;
}

.form-label {
  font-size: 28rpx;
  color: #333;
  margin-bottom: 12rpx;
  display: block;
}

.form-input {
  flex: 1;
  height: 88rpx;
  background: #F8F8F8;
  border-radius: 12rpx;
  padding: 0 24rpx;
  font-size: 28rpx;
}

.code-row {
  display: flex;
  gap: 16rpx;
}

.code-btn {
  width: 220rpx;
  height: 88rpx;
  background: #FF6B9D;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFF;
  font-size: 26rpx;
  flex-shrink: 0;

  &.disabled {
    background: #CCC;
  }
}

.btn-disabled {
  opacity: 0.5;
}

.skip-btn {
  margin-top: 32rpx;
  text-align: center;
  text {
    font-size: 28rpx;
    color: #9ca3af;
  }
}

.agreement-row {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 40rpx;
  gap: 12rpx;
}
.checkbox {
  width: 36rpx;
  height: 36rpx;
  border-radius: 18rpx;
  border: 2rpx solid #d1d5db;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  &.checked {
    border-color: #FF6B9D;
    background: rgba(255, 107, 157, 0.1);
  }
}
.check-icon {
  width: 28rpx;
  height: 28rpx;
}
.agreement-text {
  font-size: 24rpx;
  color: #9ca3af;
}
</style>
