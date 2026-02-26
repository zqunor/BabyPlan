import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useBabyStore } from './baby'
import { piggybankApi } from '@/api/piggybank'
import { isDemoBaby } from '@/utils/constants'
import { DEMO_PIGGYBANK } from '@/utils/demoData'

export const usePiggyBankStore = defineStore('piggyBank', () => {
  const records = ref([])
  const babyStore = useBabyStore()
  const loading = ref(false)

  const currentBabyRecords = computed(() => {
    if (isDemoBaby(babyStore.currentBabyId)) {
      return [...DEMO_PIGGYBANK].sort((a, b) => new Date(b.date) - new Date(a.date))
    }
    return records.value
      .filter(r => r.baby_id === babyStore.currentBabyId)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
  })

  const balance = computed(() => {
    return currentBabyRecords.value.reduce((sum, r) => {
      return r.type === 'income' ? sum + r.amount : sum - r.amount
    }, 0)
  })

  const addRecord = async (record) => {
    if (isDemoBaby(babyStore.currentBabyId)) {
      uni.showToast({ title: '示例数据不可修改', icon: 'none' })
      return
    }
    const newRecord = await piggybankApi.add({
      ...record,
      baby_id: babyStore.currentBabyId
    })
    records.value.push(newRecord)
    saveCache()
    return newRecord
  }

  const updateRecord = async (id, data) => {
    if (isDemoBaby(babyStore.currentBabyId)) {
      uni.showToast({ title: '示例数据不可修改', icon: 'none' })
      return
    }
    await piggybankApi.update({ _id: id, ...data })
    const index = records.value.findIndex(r => r._id === id)
    if (index !== -1) {
      records.value[index] = { ...records.value[index], ...data }
      saveCache()
    }
  }

  const deleteRecord = async (id) => {
    if (isDemoBaby(babyStore.currentBabyId)) {
      uni.showToast({ title: '示例数据不可修改', icon: 'none' })
      return
    }
    await piggybankApi.delete(id)
    records.value = records.value.filter(r => r._id !== id)
    saveCache()
  }

  const saveCache = () => {
    uni.setStorageSync('piggyBankRecords', records.value)
  }

  const loadRecords = async () => {
    const cached = uni.getStorageSync('piggyBankRecords')
    if (cached) records.value = cached

    try {
      loading.value = true
      const list = await piggybankApi.list(babyStore.currentBabyId)
      records.value = list
      saveCache()
    } catch (e) {
      console.error('loadRecords error:', e)
    } finally {
      loading.value = false
    }
  }

  const batchAddRecords = async (items) => {
    if (isDemoBaby(babyStore.currentBabyId)) {
      uni.showToast({ title: '示例数据不可修改', icon: 'none' })
      return []
    }
    const results = []
    for (const item of items) {
      try {
        const newItem = await piggybankApi.add({ ...item, baby_id: babyStore.currentBabyId })
        records.value.push(newItem)
        results.push({ success: true })
      } catch (e) {
        results.push({ success: false, error: e.message })
      }
    }
    saveCache()
    return results
  }

  return {
    records,
    currentBabyRecords,
    balance,
    loading,
    addRecord,
    batchAddRecords,
    updateRecord,
    deleteRecord,
    loadRecords
  }
})
