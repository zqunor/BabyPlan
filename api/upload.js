const isCloud = () => import.meta.env.VITE_USE_CLOUD === 'true'

export const uploadImage = (filePath) => {
  if (!isCloud()) {
    // 本地模式直接返回临时路径
    return Promise.resolve(filePath)
  }
  return uniCloud.uploadFile({
    filePath,
    cloudPath: `images/${Date.now()}_${Math.random().toString(36).substring(2, 8)}.jpg`
  }).then(res => res.fileID)
}

export const chooseAndUpload = (count = 1) => {
  return new Promise((resolve, reject) => {
    uni.chooseImage({
      count,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: async (res) => {
        try {
          const urls = []
          for (const path of res.tempFilePaths) {
            const url = await uploadImage(path)
            urls.push(url)
          }
          resolve(urls)
        } catch (err) {
          reject(err)
        }
      },
      fail: reject
    })
  })
}
