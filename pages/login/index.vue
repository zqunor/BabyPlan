<template>
  <view class="container">
    <view class="logo-section">
      <text class="logo-icon">👶</text>
      <text class="logo-title">宝贝计划</text>
      <text class="logo-desc">记录宝宝的每一步成长</text>
    </view>

    <view class="login-section">
      <!-- #ifdef MP-WEIXIN -->
      <button class="login-btn wx-btn" open-type="getPhoneNumber" @getphonenumber="wxLogin">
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
        <view class="login-btn phone-btn" @click="phoneLogin">
          <text>登录</text>
        </view>
      </view>
      <!-- #endif -->
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const phone = ref('')
const code = ref('')
const countdown = ref(0)
let timer = null

// 微信小程序登录
const wxLogin = async (e) => {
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
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background: #FFF;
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

.logo-icon {
  font-size: 120rpx;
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
</style>
