# Bill Tracker (账单记录器)

一个基于现代 Web 技术构建的个人财务管理应用，采用 Neo-Brutalist 设计风格，支持多级分类、智能计算键盘和交互式数据分析。

## 🛠 技术栈 (Tech Stack)

本项目采用以下核心技术构建：

- **核心框架**: React 19 + TypeScript
- **构建工具**: Vite
- **样式方案**: Tailwind CSS v4 + PostCSS
- **UI 组件库**: shadcn/ui (Radix UI) + Lucide React Icons
- **数据可视化**: Recharts (响应式图表)
- **移动端支持**: Capacitor (Android 容器)
- **状态管理**: React Hooks + LocalStorage Persistence

## 📱 Android APP 打包指南

本项目已配置 Capacitor 支持，可以直接打包为 Android APK。

### 1. 环境准备
确保您的电脑已安装：
- **Node.js** (推荐 v20+)
- **Android Studio** (必须安装 Android SDK Build-Tools)

### 2. 构建步骤

1. **安装依赖**
   ```bash
   pnpm install
   ```

2. **构建 Web 资源**
   ```bash
   pnpm build
   ```

3. **同步资源到 Android 项目**
   ```bash
   npx cap sync
   ```

4. **打开 Android Studio**
   ```bash
   npx cap open android
   ```

5. **生成 APK**
   - 在 Android Studio 中等待 Gradle Sync 完成。
   - 点击顶部菜单 **Build > Build Bundle(s) / APK(s) > Build APK(s)**。
   - 编译完成后，APK 文件通常位于 `android/app/build/outputs/apk/debug/` 目录。

## 📂 项目结构

```
/src
  /components    # UI 组件 (TransactionKeypad, Charts, etc.)
  /hooks         # 自定义 Hooks (useTransactions, useCategories)
  /pages         # 页面组件
  /lib           # 工具函数 (CSV parser, defaults)
  /types         # TypeScript 类型定义
/android         # Android 原生工程目录 (由 Capacitor 生成)
```

## ✨ 主要功能

- **多级分类**: 支持一级/二级分类管理，自定义图标。
- **智能键盘**: 内置计算器，记账更高效。
- **图表分析**: 交互式饼图/柱状图，支持下钻分析。
- **数据安全**: 本地存储，支持 CSV 导入导出备份。
