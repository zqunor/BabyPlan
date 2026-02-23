'use strict'
const db = uniCloud.database()
const collection = db.collection('milestone')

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
        type: data.type,
        title: data.title,
        content: data.content || '',
        date: data.date,
        images: data.images || [],
        height: data.height || null,
        weight: data.weight || null,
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
    default:
      return { code: -1, msg: '未知操作' }
  }
}
