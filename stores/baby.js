import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { babyApi } from '@/api/baby'

export const useBabyStore = defineStore('baby', () => {
  const babies = ref([])
  const currentBabyId = ref('')
  const loading = ref(false)

  const currentBaby = computed(() => {
    return babies.value.find(b => b._id === currentBabyId.value)
  })

  const addBaby = async (baby) => {
    const newBaby = await babyApi.add(baby)
    babies.value.push(newBaby)
    if (babies.value.length === 1) {
      setCurrentBaby(newBaby._id)
    }
    saveBabiesCache()
    return newBaby
  }

  const updateBaby = async (id, data) => {
    await babyApi.update({ _id: id, ...data })
    const index = babies.value.findIndex(b => b._id === id)
    if (index !== -1) {
      babies.value[index] = { ...babies.value[index], ...data }
      saveBabiesCache()
    }
  }

  const deleteBaby = async (id) => {
    await babyApi.delete(id)
    babies.value = babies.value.filter(b => b._id !== id)
    if (currentBabyId.value === id && babies.value.length > 0) {
      currentBabyId.value = babies.value[0]._id
    }
    saveBabiesCache()
  }

  const setCurrentBaby = (id) => {
    currentBabyId.value = id
    uni.setStorageSync('currentBabyId', id)
  }

  const saveBabiesCache = () => {
    uni.setStorageSync('babies', babies.value)
  }

  const loadBabies = async () => {
    // 先加载缓存
    const cached = uni.getStorageSync('babies')
    if (cached) babies.value = cached
    const storedId = uni.getStorageSync('currentBabyId')
    if (storedId) currentBabyId.value = storedId

    // 后台刷新云端数据
    try {
      loading.value = true
      const list = await babyApi.list()
      babies.value = list
      saveBabiesCache()
      if (!currentBabyId.value && list.length > 0) {
        setCurrentBaby(list[0]._id)
      }
    } catch (e) {
      console.error('loadBabies error:', e)
    } finally {
      loading.value = false
    }
  }

  return {
    babies,
    currentBabyId,
    currentBaby,
    loading,
    addBaby,
    updateBaby,
    deleteBaby,
    setCurrentBaby,
    loadBabies
  }
})
