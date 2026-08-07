# 🦈 鲨鱼记账

> 本地桌面记账应用 · 简单 · 快速 · 隐私优先

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Electron](https://img.shields.io/badge/Electron-33-47848f.svg)](https://www.electronjs.org/)
[![React](https://img.shields.io/badge/React-18-61dafb.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6.svg)](https://www.typescriptlang.org/)

---

## 📖 简介

「鲨鱼记账」是一款面向个人用户的本地桌面记账工具，帮助你在 **3 秒内完成一笔记账**，清晰了解自己的消费习惯。

### 为什么选择鲨鱼记账？

- 🔒 **数据只在你电脑上** — 无需注册、无需联网、不收集任何隐私
- ⚡ **3 秒完成记账** — 打开 → 输入金额 → 选分类 → 确认，极简流程
- 🎨 **深色模式** — 支持浅色/深色主题切换，跟随系统偏好
- 💰 **完全免费** — 无广告、无内购、无订阅

---

## ✨ 功能

### 📊 首页概览
- 本月支出 / 收入 / 结余数据卡片
- 最近记账记录快速查看

### ✏️ 记一笔
- 大号金额输入框，支持小数点后两位
- 支出 / 收入一键切换
- 10+ 预设分类，emoji 图标直观选择
- 日期自由选择，默认当天
- 备注（选填）

### 📋 账单记录
- 按月份筛选查看
- 按日期分组，每日收支小计
- 支持编辑和删除记录

### 📈 统计分析
- 分类支出饼图 — 一眼看清钱去哪了
- 近 6 个月收支柱状图 — 掌握消费趋势
- 月度收支概览

### ⚙️ 设置
- 自定义分类：新增、编辑、删除
- 深色模式开关
- 16 个预设分类（不可删除）

---

## 🖥️ 截图

> 待补充应用截图

---

## 🛠️ 技术栈

| 技术 | 用途 |
|------|------|
| [Electron](https://www.electronjs.org/) | 桌面应用框架，Windows + macOS 双平台 |
| [React 18](https://react.dev/) | UI 框架 |
| [TypeScript](https://www.typescriptlang.org/) | 类型安全 |
| [Vite 5](https://vitejs.dev/) | 构建工具 |
| [Ant Design 5](https://ant.design/) | UI 组件库 |
| [Zustand](https://zustand.docs.pmnd.rs/) | 轻量状态管理 |
| [Recharts](https://recharts.org/) | 图表（饼图、柱状图） |
| [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) | 本地 SQLite 数据库 |
| [Day.js](https://day.js.org/) | 日期处理 |

---

## 🚀 快速开始

### 环境要求

- Node.js >= 18
- npm >= 9

### 安装运行

```bash
# 克隆项目
git clone https://github.com/Raining127/shark-bookkeeping.git
cd shark-bookkeeping

# 安装依赖
npm install

# 启动开发模式（浏览器中运行）
npm run dev
```

> 💡 开发模式下使用浏览器 localStorage 存储数据，无需安装 Electron。访问 `http://localhost:3000` 即可体验。

### 打包桌面应用

```bash
# 打包 Windows (.exe)
npm run electron:build:win

# 打包 macOS (.dmg)
npm run electron:build:mac
```

---

## 📁 项目结构

```
shark-bookkeeping/
├── electron/                    # Electron 主进程
│   ├── main.ts                  # 主进程入口，窗口管理
│   ├── preload.ts               # 预加载脚本，安全桥接
│   └── database.ts              # SQLite 数据库操作
├── src/                         # React 渲染进程
│   ├── main.tsx                 # React 入口，主题配置
│   ├── App.tsx                  # 路由配置
│   ├── pages/                   # 页面组件
│   │   ├── Home.tsx             # 首页概览
│   │   ├── AddRecord.tsx        # 记一笔
│   │   ├── Records.tsx          # 账单记录
│   │   ├── Statistics.tsx       # 统计分析
│   │   └── Settings.tsx         # 设置
│   ├── components/              # 可复用组件
│   │   ├── Sidebar.tsx          # 侧边导航栏
│   │   ├── AmountInput.tsx      # 金额输入框
│   │   ├── CategoryPicker.tsx   # 分类选择器
│   │   ├── MonthSwitcher.tsx    # 月份切换器
│   │   └── TransactionItem.tsx  # 单条记录
│   ├── store/index.ts           # Zustand 全局状态
│   ├── db/index.ts              # 数据库抽象层
│   └── styles/global.css        # 全局样式
├── CLAUDE.md                    # 产品设计文档
└── README.md                    # 本文件
```

---

## 🗺️ 路线图

- [x] 记账（支出/收入）
- [x] 账单记录（按日期分组）
- [x] 统计分析（饼图 + 柱状图）
- [x] 自定义分类管理
- [x] 深色模式
- [ ] 数据导出 CSV
- [ ] 月度预算
- [ ] 数据备份与恢复
- [ ] 全局快捷键

---

## 📄 协议

MIT License
