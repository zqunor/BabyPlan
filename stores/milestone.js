import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useBabyStore } from './baby'
import { milestoneApi } from '@/api/milestone'

export const useMilestoneStore = defineStore('milestone', () => {
  const milestones = ref([])
  const babyStore = useBabyStore()
  const loading = ref(false)

  const currentBabyMilestones = computed(() => {
    return milestones.value
      .filter(m => m.baby_id === babyStore.currentBabyId)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
  })

  const filteredMilestones = (type) => {
    if (!type || type === 'all') return currentBabyMilestones.value
    return currentBabyMilestones.value.filter(m => m.type === type)
  }

  const addMilestone = async (milestone) => {
    const newMilestone = await milestoneApi.add({
      ...milestone,
      baby_id: babyStore.currentBabyId
    })
    milestones.value.push(newMilestone)
    saveCache()
    return newMilestone
  }

  const updateMilestone = async (id, data) => {
    await milestoneApi.update({ _id: id, ...data })
    const index = milestones.value.findIndex(m => m._id === id)
    if (index !== -1) {
      milestones.value[index] = { ...milestones.value[index], ...data }
      saveCache()
    }
  }

  const deleteMilestone = async (id) => {
    await milestoneApi.delete(id)
    milestones.value = milestones.value.filter(m => m._id !== id)
    saveCache()
  }

  const saveCache = () => {
    uni.setStorageSync('milestones', milestones.value)
  }

  const loadMilestones = async () => {
    const cached = uni.getStorageSync('milestones')
    if (cached) milestones.value = cached

    try {
      loading.value = true
      const list = await milestoneApi.list(babyStore.currentBabyId)
      milestones.value = list
      saveCache()
    } catch (e) {
      console.error('loadMilestones error:', e)
    } finally {
      loading.value = false
    }
  }

  const batchAddMilestones = async (items) => {
    const results = []
    for (const item of items) {
      try {
        const newItem = await milestoneApi.add({ ...item, baby_id: babyStore.currentBabyId })
        milestones.value.push(newItem)
        results.push({ success: true })
      } catch (e) {
        results.push({ success: false, error: e.message })
      }
    }
    saveCache()
    return results
  }

  return {
    milestones,
    currentBabyMilestones,
    filteredMilestones,
    loading,
    addMilestone,
    batchAddMilestones,
    updateMilestone,
    deleteMilestone,
    loadMilestones
  }
})
