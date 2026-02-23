const isCloud = () => import.meta.env.VITE_USE_CLOUD === 'true'

const getCollection = (name) => uni.getStorageSync(`db_${name}`) || []
const saveCollection = (name, data) => uni.setStorageSync(`db_${name}`, data)

const collectionMap = {
  'baby-api': 'baby',
  'expense-api': 'expense',
  'milestone-api': 'milestone',
  'piggybank-api': 'piggybank_record'
}

const genId = () => `${Date.now()}_${Math.random().toString(36).substring(2, 8)}`

const localHandler = (funcName, action, data) => {
  const col = collectionMap[funcName]
  if (!col) return Promise.reject(new Error(`未知云函数: ${funcName}`))

  const list = getCollection(col)

  switch (action) {
    case 'add': {
      const doc = { _id: genId(), ...data, created_at: Date.now() }
      list.push(doc)
      saveCollection(col, list)
      return Promise.resolve(doc)
    }
    case 'update': {
      const { _id, ...rest } = data
      const idx = list.findIndex(item => item._id === _id)
      if (idx !== -1) {
        list[idx] = { ...list[idx], ...rest }
        saveCollection(col, list)
      }
      return Promise.resolve()
    }
    case 'delete': {
      const filtered = list.filter(item => item._id !== data._id)
      saveCollection(col, filtered)
      return Promise.resolve()
    }
    case 'list': {
      let result = [...list]
      if (data && data.baby_id) {
        result = result.filter(item => item.baby_id === data.baby_id)
      }
      result.sort((a, b) => (b.created_at || 0) - (a.created_at || 0))
      return Promise.resolve(result)
    }
    case 'statsByCategory': {
      let items = list.filter(e => e.baby_id === data.baby_id)
      if (data.startDate && data.endDate) {
        items = items.filter(e => e.date >= data.startDate && e.date <= data.endDate)
      }
      const categoryMap = {}
      items.forEach(e => {
        if (!categoryMap[e.category]) categoryMap[e.category] = 0
        categoryMap[e.category] += e.amount
      })
      return Promise.resolve(categoryMap)
    }
    case 'monthlyTrend': {
      let items = list.filter(e => e.baby_id === data.baby_id)
      if (data.year) {
        items = items.filter(e => e.date >= `${data.year}-01-01` && e.date <= `${data.year}-12-31`)
      }
      const monthMap = {}
      items.forEach(e => {
        const month = e.date.substring(0, 7)
        if (!monthMap[month]) monthMap[month] = 0
        monthMap[month] += e.amount
      })
      return Promise.resolve(monthMap)
    }
    default:
      return Promise.reject(new Error(`未知操作: ${action}`))
  }
}

const cloudHandler = (funcName, action, data) => {
  return uniCloud.callFunction({
    name: funcName,
    data: { action, data }
  }).then(res => {
    if (res.result.code === 401) {
      uni.reLaunch({ url: '/pages/login/index' })
      return Promise.reject(new Error('未登录'))
    }
    if (res.result.code !== 0) {
      return Promise.reject(new Error(res.result.msg || '请求失败'))
    }
    return res.result.data
  })
}

export const callCloud = (funcName, action, data = {}) => {
  if (isCloud()) {
    return cloudHandler(funcName, action, data)
  }
  return localHandler(funcName, action, data)
}
