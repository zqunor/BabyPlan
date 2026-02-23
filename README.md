# BabyPlan - 宝宝计划

母婴记账与成长记录应用

## 功能特性

- 📊 日常开销记账
- 💰 宝宝小金库管理
- 📝 成长时间节点记录
- 📈 支出统计分析
- 👶 多宝宝管理
- 🔗 成长节点与账单关联

## 技术栈

- uni-app (Vue3 + Vite)
- Pinia (状态管理)
- SCSS (样式)

## 项目结构

```
BabyPlan/
├── pages/              # 页面
│   ├── index/         # 首页
│   ├── expense/       # 记账页
│   ├── piggybank/     # 小金库
│   ├── milestone/     # 成长记录
│   ├── statistics/    # 统计分析
│   └── baby/          # 宝宝管理
├── stores/            # 状态管理
│   ├── baby.js       # 宝宝数据
│   ├── expense.js    # 开销数据
│   ├── milestone.js  # 成长记录
│   └── piggyBank.js  # 小金库数据
├── styles/            # 全局样式
├── utils/             # 工具函数
├── static/            # 静态资源
├── App.vue
├── main.js
├── pages.json
└── manifest.json
```

## 开发

```bash
# 安装依赖
npm install

# 微信小程序开发
npm run dev:mp-weixin

# H5开发
npm run dev:h5

# App开发
npm run dev:app
```

## 构建

```bash
# 微信小程序构建
npm run build:mp-weixin

# H5构建
npm run build:h5

# App构建
npm run build:app
```

## 数据模型

### 宝宝 (Baby)
- id: 唯一标识
- name: 姓名
- nickname: 昵称
- birthday: 生日
- gender: 性别
- avatar: 头像

### 开销 (Expense)
- id: 唯一标识
- babyId: 关联宝宝
- amount: 金额
- category: 分类
- remark: 备注
- date: 日期

### 成长节点 (Milestone)
- id: 唯一标识
- babyId: 关联宝宝
- type: 类型
- title: 标题
- content: 内容
- date: 日期
- images: 图片
- linkedExpenses: 关联账单

### 小金库 (PiggyBank)
- id: 唯一标识
- babyId: 关联宝宝
- type: 类型 (income/expense)
- amount: 金额
- source: 来源
- remark: 备注
- date: 日期
