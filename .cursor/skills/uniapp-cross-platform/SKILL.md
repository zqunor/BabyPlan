# uniapp-cross-platform

uni-app 跨平台开发避坑指南。基于 BabyPlan 项目实战经验，涵盖 H5/小程序/App 三端兼容问题、架构决策、云端迁移等常见场景的解决方案。

---

## 适用场景

当用户进行以下工作时，应主动参考本 Skill：

- 使用 uni-app (Vue 3 + Vite) 开发跨平台应用
- 需要同时适配 H5、微信小程序、App
- 使用 uniCloud 作为后端服务
- 从本地存储迁移到云端架构
- 遇到跨平台兼容性问题

---

## 问题知识库

### 一、H5 平台适配问题

#### P1: H5 路由刷新 404

- **触发条件**：H5 构建部署后，用户刷新非首页路由
- **根因**：默认 History 模式需要服务器配置 URL rewrite
- **解决方案**：切换为 Hash 模式

```json
// manifest.json
{
  "h5": {
    "router": {
      "mode": "hash"
    }
  }
}
```

- **适用**：静态托管（GitHub Pages、OSS）场景必选 Hash 模式

#### P2: H5 图片上传无响应

- **触发条件**：使用 `uni.chooseImage` 在 H5 中上传图片
- **根因**：浏览器安全策略要求文件选择必须由用户手势直接触发，uni-app 的事件封装会打断调用链
- **解决方案**：使用透明 `<input type="file">` 覆盖层

```html
<view class="upload-btn" style="position: relative;">
  <text>上传照片</text>
  <input type="file" accept="image/*"
         style="position:absolute;top:0;left:0;width:100%;height:100%;opacity:0;"
         @change="handleFileChange" />
</view>
```

- **注意**：小程序端仍使用 `uni.chooseImage`，需条件编译：

```js
// #ifdef H5
// 使用 input file
// #endif
// #ifndef H5
uni.chooseImage({ ... })
// #endif
```

#### P3: Canvas API 跨平台不一致

- **触发条件**：使用 Canvas 动态生成图片（如头像）
- **根因**：uni-app Canvas API 在 H5 和小程序中实现差异大
- **解决方案**：避免 Canvas，改用静态资源或 CSS 方案
- **经验法则**：如果功能可以用静态资源或 CSS 实现，不要用 Canvas

#### P4: 通知/系统 API 不可用

- **触发条件**：尝试读取系统通知、剪贴板监听等原生能力
- **根因**：H5 和小程序沙箱限制，无法访问系统级 API
- **解决方案**：降级为用户主动操作（如粘贴文本 + 正则解析）
- **决策原则**：设计功能前先确认目标平台的 API 可用性

### 二、UI 组件兼容问题

#### P5: TabBar 图标不显示

- **触发条件**：`pages.json` 中配置了 iconPath 但图标不显示
- **根因**：图标文件路径错误，或格式不被某端支持
- **解决方案**：
  - 方案 A：使用 Base64 内联 SVG（推荐，跨平台最稳定）
  - 方案 B：确保图标为 PNG 格式，放在 `static/` 目录下，使用相对路径
- **规范**：TabBar 图标建议 81x81px PNG，不超过 40KB

#### P6: 第三方图表库不兼容

- **触发条件**：引入 `qiun-data-charts`、`ECharts` 等图表库
- **根因**：
  - `qiun-data-charts`：与 Vite 构建不兼容
  - `ECharts`：包体积大，小程序有 2MB 限制
- **解决方案**：简单图表用纯 CSS 实现

```css
/* 纯 CSS 柱状图示例 */
.bar {
  height: 20rpx;
  background: linear-gradient(90deg, #FF6B9D, #FF8DB5);
  border-radius: 10rpx;
  transition: width 0.3s ease;
  /* width 通过 :style 动态绑定百分比 */
}
```

- **决策树**：

```
需要图表？
├── 简单柱状/进度条 → 纯 CSS
├── 饼图/环形图 → 纯 CSS + conic-gradient
├── 复杂交互图表 → uCharts (轻量，小程序友好)
└── 数据密集型 → 仅 H5 端加载 ECharts (条件编译)
```

#### P7: UI 框架选型

- **经验**：BabyPlan 选择了自定义组件而非 uView/Vant
- **决策依据**：

| 场景 | 推荐 | 理由 |
|------|------|------|
| 快速原型 | uView / Vant Weapp | 开箱即用 |
| 深度定制 | 自定义组件 | 完全可控，无依赖冲突 |
| 性能敏感 | 自定义组件 | 减少包体积 |

### 三、架构与数据层

#### P8: 本地存储 → 云端迁移策略

- **触发条件**：项目从 localStorage 迁移到云端数据库
- **推荐架构**：API 抽象层（双模式切换）

```
┌──────────────┐
│  Pinia Store  │
└──────┬───────┘
       │
┌──────▼───────┐
│  API 抽象层   │  ← request.js 统一入口
├──────┬───────┤
│ 本地模式     │ 云端模式      │
│ (内存存储)   │ (uniCloud)   │
└──────────────┘
```

```js
// api/request.js 核心模式
const useCloud = import.meta.env.VITE_USE_CLOUD === 'true'

export async function request(action, data) {
  if (useCloud) {
    return uniCloud.callFunction({ name: action, data })
  } else {
    return localHandler(action, data)
  }
}
```

- **环境配置**：

```bash
# .env (开发)
VITE_USE_CLOUD=false

# .env.production (生产)
VITE_USE_CLOUD=true
```

- **好处**：开发时无需云端环境，生产无缝切换

#### P9: uniCloud 数据库 Schema 设计

- **必须字段**：每个集合都应包含 `user_id`、`created_at`、`updated_at`
- **权限控制**：使用 Schema 的 permission 字段限制用户只能访问自己的数据

```json
{
  "permission": {
    "read": "auth.uid == doc.user_id",
    "write": "auth.uid == doc.user_id"
  }
}
```

- **关联设计**：使用 `baby_id` 实现多宝宝数据隔离

#### P10: Pinia Store 与云端 API 集成模式

```js
// stores/example.js 推荐模式
import { defineStore } from 'pinia'
import { getList, addItem } from '@/api/example'

export const useExampleStore = defineStore('example', {
  state: () => ({
    list: [],
    loading: false
  }),
  actions: {
    async fetchList(params) {
      this.loading = true
      try {
        const res = await getList(params)
        this.list = res.data || []
      } finally {
        this.loading = false
      }
    },
    async add(item) {
      const res = await addItem(item)
      if (res.success) {
        this.list.unshift(res.data)
      }
      return res
    }
  }
})
```

### 四、构建与部署

#### P11: 构建产物路径

```bash
# 各平台构建命令与产物路径
npm run build:h5         # → dist/build/h5/
npm run build:mp-weixin  # → dist/build/mp-weixin/
npm run build:app        # → dist/build/app/
```

#### P12: Node.js 版本要求

- uni-app + Vite 要求 Node.js >= 22.12.0
- 推荐使用 nvm 管理版本：`nvm install 22 && nvm use 22`

#### P13: 环境变量配置

- Vite 环境变量必须以 `VITE_` 前缀开头才能在客户端代码中访问
- 通过 `import.meta.env.VITE_XXX` 读取

#### P14: 表单页复用（新增/编辑双模式）

- **触发条件**：需要为已有的新增表单页添加编辑功能
- **推荐模式**：通过 URL 参数 `?id=xxx` 区分新增/编辑模式

```js
// 表单页 onLoad 中判断模式
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

const editId = ref('')
const isEdit = computed(() => !!editId.value)

onLoad((query) => {
  if (query.id) {
    editId.value = query.id
    // 从 store 加载数据填充表单
    const item = store.items.find(i => i._id === query.id)
    if (item) {
      // 填充所有表单字段...
      uni.setNavigationBarTitle({ title: '编辑记录' })
    }
  }
})
```

- **关键点**：
  - 提交按钮文字根据 `isEdit` 切换（保存/更新）
  - 编辑模式下显示"删除"按钮，带 `uni.showModal` 二次确认
  - 列表页通过 `navigateTo({ url: '/pages/xxx/add?id=' + item._id })` 跳转编辑
  - 列表页也可直接加删除按钮，同样需要二次确认

---

## 快速检查清单

开发 uni-app 跨平台项目时，逐项检查：

### 启动前

- [ ] Node.js >= 22.12.0
- [ ] 确认目标平台（H5 / 小程序 / App）
- [ ] 配置 `.env` 和 `.env.production`

### 开发中

- [ ] 文件上传：H5 用 `<input type="file">`，小程序用 `uni.chooseImage`
- [ ] 路由模式：静态托管选 Hash，有服务器选 History
- [ ] 图表：优先纯 CSS，复杂场景用 uCharts
- [ ] 头像/图片生成：避免 Canvas，用静态资源
- [ ] TabBar 图标：PNG 格式放 static/ 目录，或 Base64 内联
- [ ] 系统 API：先查平台兼容性再设计功能

### 架构设计

- [ ] API 层做抽象，支持本地/云端双模式
- [ ] Store 不直接操作存储，通过 API 层中转
- [ ] 数据库 Schema 包含 user_id 权限控制
- [ ] 多实体关联用 ID 引用，不嵌套存储

### 部署前

- [ ] 检查 manifest.json 中 appid、名称、路由模式
- [ ] 小程序检查包体积 < 2MB
- [ ] H5 检查 publicPath 配置
- [ ] 测试所有目标平台的核心流程

---

## 常见错误速查

| 错误信息 | 平台 | 原因 | 解决 |
|----------|------|------|------|
| 页面刷新 404 | H5 | History 路由模式 | 改 Hash 模式 |
| chooseImage 无响应 | H5 | 手势触发链断裂 | 透明 input 覆盖 |
| Canvas 绘制空白 | H5 | API 跨平台差异 | 改用静态资源 |
| TabBar 图标空白 | 全平台 | 路径错误/格式不支持 | PNG + static/ 目录 |
| 图表库编译报错 | 全平台 | 依赖版本不兼容 | 纯 CSS 或 uCharts |
| `VITE_` 变量 undefined | 全平台 | 缺少前缀或未重启 | 检查前缀，重启 dev |
| uniCloud 401 | 云端 | Token 过期 | 重新登录获取 Token |
| Schema 权限拒绝 | 云端 | permission 配置错误 | 检查 auth.uid 匹配 |

---

> 本 Skill 基于 BabyPlan（宝贝计划）项目 2026-02 开发实战经验总结。
