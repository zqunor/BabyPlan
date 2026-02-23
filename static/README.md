# 静态资源目录

## 目录结构

```
static/
├── tabbar/          # 底部导航栏图标
│   ├── home.png
│   ├── home-active.png
│   ├── milestone.png
│   ├── milestone-active.png
│   ├── statistics.png
│   ├── statistics-active.png
│   ├── mine.png
│   └── mine-active.png
├── images/          # 图片资源
└── icons/           # 图标资源
```

## 图标规格

### Tabbar 图标
- 尺寸: 81px × 81px (推荐)
- 格式: PNG
- 背景: 透明
- 颜色:
  - 未选中: #999999
  - 选中: #FF6B9D

## 占位说明

当前项目使用占位图标路径，实际开发时需要替换为真实图标文件。

可以使用以下方式获取图标：
1. 使用 iconfont 等图标库
2. 设计师提供的切图
3. 使用 uni-app 官方图标库
