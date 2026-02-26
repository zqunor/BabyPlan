import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const isCloud = () => import.meta.env.VITE_USE_CLOUD === 'true'

export const useUserStore = defineStore('user', () => {
  const token = ref('')
  const userInfo = ref(null)

  const isLoggedIn = computed(() => {
    if (!isCloud()) return true
    return !!token.value
  })

  const setToken = (t) => {
    token.value = t
    uni.setStorageSync('uni_id_token', t)
  }

  const setUserInfo = (info) => {
    userInfo.value = info
    uni.setStorageSync('user_info', info)
  }

  const loadFromStorage = () => {
    if (!isCloud()) {
      token.value = 'local_dev_token'
      userInfo.value = { _id: 'local_user', nickname: '开发用户' }
      return
    }
    token.value = uni.getStorageSync('uni_id_token') || ''
    userInfo.value = uni.getStorageSync('user_info') || null
  }

  const logout = () => {
    token.value = ''
    userInfo.value = null
    uni.removeStorageSync('uni_id_token')
    uni.removeStorageSync('user_info')
    if (isCloud()) {
      uni.reLaunch({ url: '/pages/login/index' })
    } else {
      uni.showToast({ title: '已退出登录', icon: 'success' })
      setTimeout(() => {
        uni.reLaunch({ url: '/pages/index/index' })
      }, 500)
    }
  }

  const checkLogin = () => {
    loadFromStorage()
    if (!isLoggedIn.value) {
      uni.reLaunch({ url: '/pages/login/index' })
      return false
    }
    return true
  }

  return {
    token, userInfo, isLoggedIn,
    setToken, setUserInfo, loadFromStorage, logout, checkLogin
  }
})
