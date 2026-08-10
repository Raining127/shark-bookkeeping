/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import electron from 'vite-plugin-electron'
import renderer from 'vite-plugin-electron-renderer'
import path from 'path'

export default defineConfig({
  plugins: [
    react(),
    electron([
      {
        entry: 'electron/main.ts',
        vite: {
          build: {
            outDir: 'dist-electron',
            rollupOptions: {
              external: ['better-sqlite3']
            }
          }
        }
      },
      {
        entry: 'electron/preload.ts',
        onstart(options) {
          options.reload()
        }
      }
    ]),
    renderer()
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  test: {
    // 测试环境：jsdom 模拟浏览器 DOM
    environment: 'jsdom',
    // 全局变量（不必在每个测试文件 import describe/it/expect）
    globals: true,
    // 测试初始化文件
    setupFiles: 'src/test/setup.ts',
    // CSS 模块处理
    css: {
      modules: { classNameStrategy: 'non-scoped' }
    }
  }
})
