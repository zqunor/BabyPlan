import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { babyApi } from '@/api/baby'
import { DEMO_BABY_ID, isDemoBaby } from '@/utils/constants'
import { DEMO_BABY } from '@/utils/demoData'

export const useBabyStore = defineStore('baby', () => {
  const _realBabies = ref([])
  const currentBabyId = ref('')
  const loading = ref(false)

  // Always append demo baby at the end
  const babies = computed(() => [..._realBabies.value, DEMO_BABY])

  const currentBaby = computed(() => {
    return babies.value.find(b => b._id === currentBabyId.value)
  })

  const addBaby = async (baby) => {
    const newBaby = await babyApi.add(baby)
    _realBabies.value.push(newBaby)
    if (_realBabies.value.length === 1) {
      setCurrentBaby(newBaby._id)
    }
    saveBabiesCache()
    return newBaby
  }

  const updateBaby = async (id, data) => {
    if (isDemoBaby(id)) {
      uni.showToast({ title: '示例数据不可修改', icon: 'none' })
      return
    }
    await babyApi.update({ _id: id, ...data })
    const index = _realBabies.value.findIndex(b => b._id === id)
    if (index !== -1) {
      _realBabies.value[index] = { ..._realBabies.value[index], ...data }
      saveBabiesCache()
    }
  }

  const deleteBaby = async (id) => {
    if (isDemoBaby(id)) {
      uni.showToast({ title: '示例宝宝不可删除', icon: 'none' })
      return
    }
    await babyApi.delete(id)
    _realBabies.value = _realBabies.value.filter(b => b._id !== id)
    if (currentBabyId.value === id) {
      setCurrentBaby(_realBabies.value.length > 0 ? _realBabies.value[0]._id : DEMO_BABY_ID)
    }
    saveBabiesCache()
  }

  const setCurrentBaby = (id) => {
    currentBabyId.value = id
    uni.setStorageSync('currentBabyId', id)
  }

  const saveBabiesCache = () => {
    uni.setStorageSync('babies', _realBabies.value)
  }

  const loadBabies = async () => {
    const cached = uni.getStorageSync('babies')
    if (cached) _realBabies.value = cached
    const storedId = uni.getStorageSync('currentBabyId')
    if (storedId) currentBabyId.value = storedId

    try {
      loading.value = true
      const list = await babyApi.list()
      _realBabies.value = list
      saveBabiesCache()
      if (!currentBabyId.value) {
        setCurrentBaby(list.length > 0 ? list[0]._id : DEMO_BABY_ID)
      }
    } catch (e) {
      console.error('loadBabies error:', e)
      // If no baby selected after cache+cloud, default to demo
      if (!currentBabyId.value) {
        setCurrentBaby(DEMO_BABY_ID)
      }
    } finally {
      loading.value = false
    }
  }

  return {
    babies,
    _realBabies,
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
