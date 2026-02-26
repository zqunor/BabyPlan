import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useBabyStore } from './baby'
import { expenseApi } from '@/api/expense'
import { isDemoBaby } from '@/utils/constants'
import { DEMO_EXPENSES } from '@/utils/demoData'

export const useExpenseStore = defineStore('expense', () => {
  const expenses = ref([])
  const babyStore = useBabyStore()
  const loading = ref(false)

  const currentBabyExpenses = computed(() => {
    if (isDemoBaby(babyStore.currentBabyId)) return DEMO_EXPENSES
    return expenses.value.filter(e => e.baby_id === babyStore.currentBabyId)
  })

  const monthTotal = computed(() => {
    const now = new Date()
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    return currentBabyExpenses.value
      .filter(e => e.date.startsWith(currentMonth))
      .reduce((sum, e) => sum + e.amount, 0)
  })

  const addExpense = async (expense) => {
    if (isDemoBaby(babyStore.currentBabyId)) {
      uni.showToast({ title: '示例数据不可修改', icon: 'none' })
      return
    }
    const newExpense = await expenseApi.add({
      ...expense,
      baby_id: babyStore.currentBabyId
    })
    expenses.value.push(newExpense)
    saveCache()
    return newExpense
  }

  const updateExpense = async (id, data) => {
    if (isDemoBaby(babyStore.currentBabyId)) {
      uni.showToast({ title: '示例数据不可修改', icon: 'none' })
      return
    }
    await expenseApi.update({ _id: id, ...data })
    const index = expenses.value.findIndex(e => e._id === id)
    if (index !== -1) {
      expenses.value[index] = { ...expenses.value[index], ...data }
      saveCache()
    }
  }

  const deleteExpense = async (id) => {
    if (isDemoBaby(babyStore.currentBabyId)) {
      uni.showToast({ title: '示例数据不可修改', icon: 'none' })
      return
    }
    await expenseApi.delete(id)
    expenses.value = expenses.value.filter(e => e._id !== id)
    saveCache()
  }

  const saveCache = () => {
    uni.setStorageSync('expenses', expenses.value)
  }

  const loadExpenses = async () => {
    const cached = uni.getStorageSync('expenses')
    if (cached) expenses.value = cached

    try {
      loading.value = true
      const list = await expenseApi.list(babyStore.currentBabyId)
      expenses.value = list
      saveCache()

      // 一次性迁移：daily → diaper
      const migrated = uni.getStorageSync('migrated_daily_to_diaper')
      if (!migrated) {
        const dailyItems = expenses.value.filter(e => e.category === 'daily')
        if (dailyItems.length > 0) {
          for (const item of dailyItems) {
            try {
              await expenseApi.update({ _id: item._id, category: 'diaper' })
              item.category = 'diaper'
            } catch (err) {
              console.error('migrate daily→diaper failed:', item._id, err)
            }
          }
          saveCache()
        }
        uni.setStorageSync('migrated_daily_to_diaper', true)
      }
    } catch (e) {
      console.error('loadExpenses error:', e)
    } finally {
      loading.value = false
    }
  }

  const batchAddExpenses = async (items) => {
    if (isDemoBaby(babyStore.currentBabyId)) {
      uni.showToast({ title: '示例数据不可修改', icon: 'none' })
      return []
    }
    const results = []
    for (const item of items) {
      try {
        const newItem = await expenseApi.add({ ...item, baby_id: babyStore.currentBabyId })
        expenses.value.push(newItem)
        results.push({ success: true })
      } catch (e) {
        results.push({ success: false, error: e.message })
      }
    }
    saveCache()
    return results
  }

  return {
    expenses,
    currentBabyExpenses,
    monthTotal,
    loading,
    addExpense,
    batchAddExpenses,
    updateExpense,
    deleteExpense,
    loadExpenses
  }
})
