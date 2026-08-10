// 测试环境初始化文件
// Vitest 会在每个测试文件之前自动执行这个文件

import '@testing-library/jest-dom/vitest'

// Mock Electron API（因为测试环境没有 Electron）
// 如果你的组件用到了 window.electronAPI，这里预先 Mock
