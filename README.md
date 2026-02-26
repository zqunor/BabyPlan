# BabyPlan - 宝宝计划 👶

一款旨在帮助父母轻松记录宝宝成长历程、管理开支以及追踪健康数据的母婴管理应用。

---

## 🌟 核心功能

### 📊 财务管理

- **日常记账**：多维度分类记录宝宝的每一笔开销（奶粉、尿不湿、医疗等）。
- **智能识别**：AI 驱动的智能记账功能，支持一句话记录。
- **统计报告**：自动生成消费结构图表，养娃成本一目了然。

### 📝 成长记录

- **成长时间轴**：记录宝宝的每一个重要时刻。
- **身体数据**：追踪身高、体重、头围等生长数据，见证点滴成长。

### 💉 健康护航

- **接种计划**：基于宝宝生日自动生成的科学接种时间表。
- **状态追踪**：区分一类/二类疫苗，实时标记接种状态。

### 💰 宝宝小金库

- **专属账户**：记录红包、补贴，实现专款专用。

---

## 📸 应用预览

```carousel
![首页](file:///Users/zhouqun/Code/App/BabyPlan/docs/images/home.png)
<!-- slide -->
![记一笔](file:///Users/zhouqun/Code/App/BabyPlan/docs/images/expense.png)
<!-- slide -->
![成长记录](file:///Users/zhouqun/Code/App/BabyPlan/docs/images/milestone.png)
<!-- slide -->
![疫苗时间表](file:///Users/zhouqun/Code/App/BabyPlan/docs/images/vaccine.png)
<!-- slide -->
![统计分析](file:///Users/zhouqun/Code/App/BabyPlan/docs/images/statistics.png)
<!-- slide -->
![小金库](file:///Users/zhouqun/Code/App/BabyPlan/docs/images/piggybank.png)
<!-- slide -->
![我的](file:///Users/zhouqun/Code/App/BabyPlan/docs/images/mine.png)
```

---

## 📖 用户使用教程

### 1. 开启记录之旅

- **添加宝宝**：在“我的”页面点击“添加宝宝”，填入名称和生日。
- **个性化建议**：系统将根据生日自动配置成长阶段和疫苗计划。

### 2. 轻松记账

- **手动输入**：点击底部的 **+** 按钮，选择分类并输入金额。
- **智能记账**：在“记一笔”页面使用“智能识别”，输入如“今天买了50块钱尿不湿”即可自动分类。

### 3. 守护健康

- **疫苗查阅**：点击首页的“疫苗”入口，查看宝宝接种节点。
- **及时标记**：接种完成后及时更新状态，防止漏打。

### 4. 珍藏瞬间

- **成长时刻**：在“成长”页面记录宝宝的新本领或体检数据，支持上传精美照片。

### 5. 财务回顾

- **消费分析**：定期访问“统计”页面，查看消费占比，合理调控育儿预算。

---

## 🛠 开发指南

### 技术栈

- **核心**：uni-app (Vue3 + Vite)
- **状态**：Pinia
- **样式**：SCSS + Vanilla CSS

### 运行项目

```bash
# 安装依赖
npm install

# 运行 H5 版本
npm run dev:h5

# 运行微信小程序
npm run dev:mp-weixin
```

### 构建部署

```bash
# 构建 H5
npm run build:h5

# 构建小程序
npm run build:mp-weixin
```

---

## 📂 项目结构

```
BabyPlan/
├── pages/              # 页面 (首页, 记账, 成长, 统计等)
├── stores/            # Pinia 状态管理
├── components/        # 公共组件
├── static/            # 静态资源 (图标, 图片)
├── utils/             # 工具函数 (疫苗数据, 格式化)
└── docs/              # 项目文档与截图
```

---

Made with ❤️ for Babies.
