# 鲨鱼记账 (Shark Bookkeeping)

> 本地桌面记账应用 | Electron + React + TypeScript | Windows + macOS

---

## 一、产品定位

「鲨鱼记账」是一款**本地桌面记账工具**，帮助个人用户快速记录日常收支，了解消费习惯。

- **数据只存在电脑上**，无需注册、无需联网、不收集任何隐私
- **3 秒完成一笔记录**，追求简单快速
- **免费使用**

### 目标用户
- 个人用户，想清楚知道钱花在哪里
- 不喜欢复杂的财务软件
- 注重隐私

---

## 二、技术栈

| 技术 | 作用 | 版本 |
|------|------|------|
| Electron | 桌面应用框架（Win/Mac 双平台） | 最新 |
| React | UI 框架 | 18 |
| TypeScript | 类型安全 | 5 |
| Vite | 构建工具 | 5 |
| Ant Design | UI 组件库 | 5 |
| Zustand | 状态管理 | 4 |
| Recharts | 图表库 | 2 |
| better-sqlite3 | 本地数据库 | 11 |
| Day.js | 日期处理 | 1 |
| React Router | 路由 | 6 |

---

## 三、页面结构（5 个页面）

```
侧边导航栏
├── 🦈 首页概览   → /home
├── ✏️ 记一笔     → /add
├── 📋 账单记录   → /records
├── 📈 统计分析   → /statistics
└── ⚙️ 设置       → /settings
```

### 页面 1：首页概览 (`/home`)
- 本月支出 / 本月收入 / 本月结余 三张数字卡片
- 最近 5 条记账记录
- 「记一笔」快捷入口按钮

### 页面 2：记一笔 (`/add`)
- 金额输入框（自动格式化为带小数点）
- 支出/收入切换
- 分类图标网格选择
- 日期选择器（默认当天）
- 备注输入框（选填）
- 「确认记账」按钮

### 页面 3：账单记录 (`/records`)
- 月份切换器
- 按日期分组的记录列表
- 每日收支小计
- 支持删除和编辑记录

### 页面 4：统计分析 (`/statistics`)
- 月份切换器
- 月度收支概览
- 分类支出饼图
- 近 6 个月收支柱状图

### 页面 5：设置 (`/settings`)
- 分类管理（新增/编辑/删除）
- 应用信息

---

## 四、数据模型（SQLite）

### transactions 表
```
id            INTEGER  主键自增
type          TEXT     'expense' | 'income'
amount        REAL     金额（元）
category_id   INTEGER  关联分类ID
date          TEXT     日期 YYYY-MM-DD
note          TEXT     备注（可选）
created_at    TEXT     创建时间戳
```

### categories 表
```
id         INTEGER  主键自增
name       TEXT     分类名称
icon       TEXT     图标 emoji
type       TEXT     'expense' | 'income'
is_default INTEGER  是否预设（预设不可删除）
```

### 预设分类

| 类型 | 分类 |
|------|------|
| 支出 | 🍔餐饮 🚌交通 🛒购物 🎮娱乐 🏠居住 📱通讯 💊医疗 📚教育 🎁人情 📦其他 |
| 收入 | 💰工资 🎯奖金 💻兼职 📈理财 ↩️退款 📦其他 |

---

## 五、项目目录结构

```
shark-bookkeeping/
├── package.json
├── index.html
├── vite.config.ts
├── tsconfig.json
├── electron-builder.yml
├── CLAUDE.md                    # 本文件
├── electron/                    # Electron 主进程
│   ├── main.ts                  # 主进程入口
│   ├── preload.ts               # 预加载脚本
│   └── database.ts              # 数据库初始化与操作
├── src/                         # React 渲染进程
│   ├── main.tsx                 # React 入口
│   ├── App.tsx                  # 路由配置
│   ├── pages/
│   │   ├── Home.tsx             # 首页概览
│   │   ├── AddRecord.tsx        # 记一笔
│   │   ├── Records.tsx          # 账单记录
│   │   ├── Statistics.tsx       # 统计分析
│   │   └── Settings.tsx         # 设置
│   ├── components/
│   │   ├── Sidebar.tsx          # 侧边导航
│   │   ├── AmountInput.tsx      # 金额输入
│   │   ├── CategoryPicker.tsx   # 分类选择器
│   │   ├── MonthSwitcher.tsx    # 月份切换器
│   │   └── TransactionItem.tsx  # 单条记录
│   ├── store/
│   │   └── index.ts             # Zustand 全局状态
│   └── styles/
│       └── global.css           # 全局样式
```

---

## 六、开发命令

```bash
npm run dev              # 启动开发模式（Vite + Electron）
npm run electron:build   # 打包桌面应用
```

---

## 七、设计原则

1. **简单优先**：每个页面只做一件事，一眼就能看懂
2. **快速记账**：打开 App → 输入金额 → 选分类 → 确认，3 秒完成
3. **本地优先**：所有数据存本地 SQLite，不依赖网络
4. **中文优先**：界面全中文，日期格式、货币符号都本地化
