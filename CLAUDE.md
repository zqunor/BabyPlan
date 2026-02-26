# 宝贝计划 (BabyPlan) - 开发指南

## 技术栈

- uni-app 3.0 + Vue 3 (Composition API) + Pinia + SCSS
- 跨平台: H5, 微信小程序, Native App
- uniCloud (阿里云) 云函数 + localStorage 本地回退

## 设计系统

### 主题色

- 主色: #FF6B9D (粉色)
- 渐变: linear-gradient(135deg, #FF6B9D 0%, #FFA5C0 100%)
- 背景: #FDF2F8 (首页) / #F8F8F8 (其他页)
- 卡片阴影: box-shadow: 0 2rpx 12rpx rgba(244, 114, 182, 0.08)

### SVG 图标规范

所有 UI 图标使用 SVG，存放在 `/static/icons/`，禁止使用 emoji 作为图标。

**设计风格: 线条描边法 (Line Stroke)**

1. viewBox="0 0 24 24"，无固定 width/height
2. fill="none"，使用 stroke 绘制
3. stroke-width="1.8"，stroke-linecap="round"，stroke-linejoin="round"
4. 单色描边，颜色对应分类
5. 风格统一：与 tabbar 图标保持一致的简洁线条感

**配色对应:**
| 分类 | 颜色 | 用途 |
|------|------|------|
| #F472B6 | 粉色 | 饮食、疫苗、宝宝、礼物 |
| #22C55E | 绿色 | 日用、身高体重、导入、成功 |
| #3B82F6 | 蓝色 | 医疗、体检、信息、导出、链接 |
| #8B5CF6 | 紫色 | 教育、派对 |
| #F97316 | 橙色 | 玩具、蛋糕、备份 |
| #14B8A6 | 青色 | 衣物 |
| #F59E0B | 黄色 | 成长、灯泡、星星 |
| #E11D48 | 红色 | 支出、删除、退出、鞭炮、红包 |
| #059669 | 深绿 | 收入、金钱、存钱罐 |
| #6B7280 | 灰色 | 其他、笔记、齿轮、相机、文档 |
| #9CA3AF | 浅灰 | 箭头 |

### 收入/支出图标配色规范

| 类型 | 图标           | 颜色         | 说明                              |
| ---- | -------------- | ------------ | --------------------------------- |
| 收入 | `coin-in.svg`  | #059669 深绿 | 绿色钱币 + 向下箭头，表示"钱进来" |
| 支出 | `coin-out.svg` | #E11D48 红色 | 红色钱币 + 向上箭头，表示"钱出去" |

> 首页"最近记录"中，收入项的图标背景使用 `#ECFDF5` 浅绿底，支出项使用 `#FEF2F2` 浅红底，与金额颜色(收入绿/支出红)保持一致。

**新增图标时:**

- 保持线条描边风格，不要用填充块风格
- fill="none"，只用 stroke 绘制
- stroke-width="1.8"，stroke-linecap/linejoin="round"
- 描边颜色使用对应分类颜色
- 在 `utils/constants.js` 对应数组中添加 `svgIcon` 路径

### 尺寸规范 (rpx)

- 列表项图标: 36rpx
- Tab 图标: 32rpx
- 分类选择器图标: 40rpx
- 菜单箭头: 28rpx
- Tabbar 图标: 需转为 81x81 PNG
