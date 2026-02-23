'use strict'
const db = uniCloud.database()
const collection = db.collection('baby')

exports.main = async (event, context) => {
  const { action, data } = event

  // 验证用户身份
  const payload = await uniCloud.checkToken(event.uniIdToken)
  if (payload.code) {
    return { code: 401, msg: '请先登录' }
  }
  const uid = payload.uid

  switch (action) {
    case 'add': {
      const now = Date.now()
      const doc = {
        user_id: uid,
        name: data.name,
        gender: data.gender,
        birthday: data.birthday,
        avatar: data.avatar || '',
        created_at: now,
        updated_at: now
      }
      const res = await collection.add(doc)
      return { code: 0, data: { _id: res.id, ...doc } }
    }
    case 'update': {
      const { _id, ...updateData } = data
      updateData.updated_at = Date.now()
      await collection.doc(_id).update(updateData)
      return { code: 0, msg: '更新成功' }
    }
    case 'delete': {
      await collection.doc(data._id).remove()
      return { code: 0, msg: '删除成功' }
    }
    case 'list': {
      const res = await collection.where({ user_id: uid }).orderBy('created_at', 'desc').get()
      return { code: 0, data: res.data }
    }
    default:
      return { code: -1, msg: '未知操作' }
  }
}
