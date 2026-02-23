'use strict'
const db = uniCloud.database()
const collection = db.collection('expense')

exports.main = async (event, context) => {
  const { action, data } = event

  const payload = await uniCloud.checkToken(event.uniIdToken)
  if (payload.code) {
    return { code: 401, msg: '请先登录' }
  }
  const uid = payload.uid

  switch (action) {
    case 'add': {
      const doc = {
        user_id: uid,
        baby_id: data.baby_id,
        amount: parseFloat(data.amount),
        category: data.category,
        remark: data.remark || '',
        date: data.date,
        created_at: Date.now()
      }
      const res = await collection.add(doc)
      return { code: 0, data: { _id: res.id, ...doc } }
    }
    case 'update': {
      const { _id, ...updateData } = data
      await collection.doc(_id).update(updateData)
      return { code: 0, msg: '更新成功' }
    }
    case 'delete': {
      await collection.doc(data._id).remove()
      return { code: 0, msg: '删除成功' }
    }
    case 'list': {
      const where = { user_id: uid }
      if (data && data.baby_id) where.baby_id = data.baby_id
      const res = await collection.where(where).orderBy('date', 'desc').limit(100).get()
      return { code: 0, data: res.data }
    }
    case 'statsByCategory': {
      const where = { user_id: uid, baby_id: data.baby_id }
      if (data.startDate && data.endDate) {
        where.date = db.command.gte(data.startDate).and(db.command.lte(data.endDate))
      }
      const res = await collection.where(where).get()
      const categoryMap = {}
      res.data.forEach(item => {
        if (!categoryMap[item.category]) categoryMap[item.category] = 0
        categoryMap[item.category] += item.amount
      })
      return { code: 0, data: categoryMap }
    }
    case 'monthlyTrend': {
      const where = { user_id: uid, baby_id: data.baby_id }
      if (data.year) {
        where.date = db.command.gte(`${data.year}-01-01`).and(db.command.lte(`${data.year}-12-31`))
      }
      const res = await collection.where(where).get()
      const monthMap = {}
      res.data.forEach(item => {
        const month = item.date.substring(0, 7)
        if (!monthMap[month]) monthMap[month] = 0
        monthMap[month] += item.amount
      })
      return { code: 0, data: monthMap }
    }
    default:
      return { code: -1, msg: '未知操作' }
  }
}
