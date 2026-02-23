import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useBabyStore } from './baby'
import { expenseApi } from '@/api/expense'

export const useExpenseStore = defineStore('expense', () => {
  const expenses = ref([])
  const babyStore = useBabyStore()
  const loading = ref(false)

  const currentBabyExpenses = computed(() => {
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
    const newExpense = await expenseApi.add({
      ...expense,
      baby_id: babyStore.currentBabyId
    })
    expenses.value.push(newExpense)
    saveCache()
    return newExpense
  }

  const updateExpense = async (id, data) => {
    await expenseApi.update({ _id: id, ...data })
    const index = expenses.value.findIndex(e => e._id === id)
    if (index !== -1) {
      expenses.value[index] = { ...expenses.value[index], ...data }
      saveCache()
    }
  }

  const deleteExpense = async (id) => {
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
    } catch (e) {
      console.error('loadExpenses error:', e)
    } finally {
      loading.value = false
    }
  }

  const batchAddExpenses = async (items) => {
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
