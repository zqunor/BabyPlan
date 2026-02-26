import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'
import fs from 'fs'
import path from 'path'
import manifest from './manifest.json'

// 微信小程序构建后清理 H5 专用资源
function cleanMpWeixinAssets() {
  const h5OnlyFiles = [
    'static/icon-192.png',
    'static/icon-512.png',
    'static/apple-touch-icon.png',
    'static/favicon-16.png',
    'static/favicon-32.png',
    'static/logo.svg'
  ]
  return {
    name: 'clean-mp-weixin-assets',
    closeBundle() {
      if (process.env.UNI_PLATFORM !== 'mp-weixin') return
      if (process.env.NODE_ENV !== 'production') return
      const outDir = path.resolve(process.env.UNI_OUTPUT_DIR || '')
      if (!outDir || !fs.existsSync(outDir)) return
      for (const file of h5OnlyFiles) {
        const filePath = path.join(outDir, file)
        try { fs.unlinkSync(filePath) } catch {}
      }
    }
  }
}

export default defineConfig({
  plugins: [uni(), cleanMpWeixinAssets()],
  define: {
    __APP_VERSION__: JSON.stringify(manifest.versionName || '1.0.0')
  },
  server: {
    port: 3000,
    host: '0.0.0.0'
  }
})
