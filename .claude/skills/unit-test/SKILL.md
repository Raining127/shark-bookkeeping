---
name: unit-test
description: 创建并执行单元测试，生成测试报告。使用场景：用户要求写测试、运行测试、测试某个文件/组件/目录。
argument-hint: "[文件路径|组件名|目录]"
allowed-tools: Read, Write, Edit, Bash, Glob, Grep, TodoWrite
---

# 单元测试技能

当用户调用 `/unit-test` 命令时，按以下流程执行。

## 触发方式

用户输入 `/unit-test <目标>`，其中 `<目标>` 可以是：
- **文件路径**：如 `/unit-test src/pages/Home.tsx`
- **组件名**：如 `/unit-test Home`
- **目录**：如 `/unit-test src/store`
- **不指定**：如 `/unit-test`（对整个 `src/` 目录新增/变更的代码写测试）

---

## 执行流程

### 阶段 1：分析目标代码

1. 读取目标文件，理解其：
   - 导出了什么（组件 / 函数 / Hook / Store）
   - 依赖了什么外部模块（db、store、router、Electron API...）
   - 有哪些分支逻辑（if/else、switch、不同 props 组合）
2. 列出所有需要覆盖的测试场景，优先关注：
   - **正常路径**：正确输入 → 正确输出
   - **边界情况**：空数据、0 值、最大/最小值
   - **异常路径**：错误输入 → 合理的错误处理
   - **交互行为**：点击、输入、导航

### 阶段 2：确定 Mock 策略

根据本项目的技术栈，以下模块需要在测试中 Mock：

| 模块 | Mock 方式 | 原因 |
|------|----------|------|
| `../db`（better-sqlite3） | `vi.mock('../db')` | Electron 原生模块无法在 Node 测试环境运行 |
| `react-router-dom` | `vi.mock('react-router-dom')` | 测试中不需要真实路由 |
| `zustand` store | 直接调用 `useAppStore.setState()` | Zustand 支持在测试中直接修改状态 |
| Electron API | 在 `setup.ts` 中全局 Mock `window.electronAPI` | 避免运行时错误 |
| `dayjs` | 使用 `vi.useFakeTimers()` 固定时间 | 确保日期相关测试结果可预测 |

### 阶段 3：生成测试文件

1. 测试文件放在被测文件同目录，命名为 `<文件名>.test.ts(x)`
2. 按照以下模板结构：

```typescript
// 描述块：被测模块名
describe('ComponentName / FunctionName', () => {
  // 每个测试用例前的前置准备
  beforeEach(() => {
    // 重置 Mock、清理状态
  })

  // 分组：按功能点分
  describe('功能点 A', () => {
    it('应该做 XXX', () => {
      // 1. 准备（Arrange）
      // 2. 执行（Act）
      // 3. 断言（Assert）
    })
  })
})
```

3. 测试用例命名规范：
   - 使用中文描述：`it('应该在金额为 0 时显示提示')`
   - 描述要具体，说清楚「输入什么 → 期望什么」
   - 一个 it 只测一件事

4. 代码示例（针对本项目）：

```typescript
// 纯函数测试示例
import { describe, it, expect } from 'vitest'

describe('formatMonth', () => {
  it('应该将 YYYY-MM 格式化为 "YYYY年M月"', () => {
    expect(formatMonth('2026-08')).toBe('2026年8月')
  })

  it('应该正确处理 01 月（去掉前导零）', () => {
    expect(formatMonth('2026-01')).toBe('2026年1月')
  })
})
```

```typescript
// React 组件测试示例
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

// Mock 数据库模块
vi.mock('../db', () => ({
  db: {
    getTransactions: vi.fn(() => Promise.resolve([])),
    getCategories: vi.fn(() => Promise.resolve([]))
  }
}))

describe('Home 页面', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('应该在无记录时显示空状态提示', async () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    )
    expect(await screen.findByText(/还没有记录/)).toBeInTheDocument()
  })

  it('应该渲染"记一笔"快捷按钮', () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    )
    expect(screen.getByText('记一笔')).toBeInTheDocument()
  })
})
```

```typescript
// Zustand Store 测试示例
import { useAppStore } from '../store'

describe('useAppStore', () => {
  beforeEach(() => {
    // 重置 store 到初始状态
    useAppStore.setState({
      themeMode: 'light',
      currentMonth: '2026-08'
    })
  })

  it('toggleTheme 应该从 light 切换到 dark', () => {
    expect(useAppStore.getState().themeMode).toBe('light')
    useAppStore.getState().toggleTheme()
    expect(useAppStore.getState().themeMode).toBe('dark')
  })
})
```

### 阶段 4：执行测试

1. 运行 `npx vitest run <测试文件路径>` 执行测试
2. 如果有多个测试文件，用空格分隔
3. 如果所有测试通过，进入阶段 5
4. 如果有测试失败：
   - 分析失败原因（是测试写错了还是代码有 bug？）
   - 如果测试写错了 → 修复测试后重新执行
   - 如果是代码有 bug → 在报告中标注，询问用户是否修复
   - 最多重试 2 次修复

### 阶段 5：生成测试报告

按以下格式输出报告：

```
## 🧪 单元测试报告

**测试目标**：<文件/组件名>
**测试时间**：<当前时间>
**测试结果**：✅ 全部通过 / ❌ N 个失败

### 覆盖统计
| 指标 | 数量 |
|------|------|
| 测试文件 | X 个 |
| 测试用例 | X 个 |
| 通过 | X 个 |
| 失败 | X 个 |

### 测试用例清单
- ✅ 应该在金额为 0 时显示提示
- ✅ 应该正确格式化日期
- ❌ 应该在点击后跳转到记录页 — **失败原因：xxx**

### 未覆盖的风险点
- ⚠️ <描述没有被测试覆盖但可能有风险的地方>
```

---

## 测试质量标准

1. **覆盖率不是唯一指标**：覆盖所有边界情况 > 追求 100% 行覆盖率
2. **测试应该独立**：每个测试用例不依赖其他测试的执行结果
3. **不要测实现细节**：测组件渲染了什么、用户交互后发生了什么，不测内部 state 具体是什么值
4. **Mock 要合理**：Mock 的是「外部依赖」，不是「被测代码本身」
5. **一条用例一个断言主题**：避免在一个 it 里测多个不相关的行为

---

## 约束

- 测试文件统一命名为 `<被测文件名>.test.ts(x)`，放在被测文件同目录
- 不修改被测源代码，除非发现明确的 bug（需先告知用户）
- 如果用户指定的目标文件不存在，提示用户并列出可能的文件
- 如果 `vitest` 未安装，提示用户运行 `npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom`
- 不测试第三方库的内部行为（如 Ant Design 组件、Recharts 图表）
