<script setup>
import { onLaunch, onShow, onHide } from '@dcloudio/uni-app'
import { useUserStore } from '@/stores/user'
import { useBabyStore } from '@/stores/baby'

onLaunch(() => {
  const userStore = useUserStore()
  userStore.loadFromStorage()
  if (userStore.isLoggedIn) {
    const babyStore = useBabyStore()
    babyStore.loadBabies()
  } else {
    uni.reLaunch({ url: '/pages/login/index' })
  }
})

onShow(() => {
  console.log('App Show')
})

onHide(() => {
  console.log('App Hide')
})
</script>

<style lang="scss">
@import '@/styles/common.scss';
</style>
