# Python数据分析实训平台

一个基于React 18 + TypeScript + Pyodide的纯前端Python数据分析实训平台，支持在浏览器中运行Python代码，提供3阶梯度任务体系。

## 🚀 项目特性

### 核心功能
- **代码编辑器**：集成Monaco Editor，支持Python语法高亮
- **Python运行环境**：基于Pyodide在浏览器中运行Python代码
- **数据处理**：支持CSV文件上传和内置数据集（Iris、Titanic、Tips）
- **图表生成**：集成Matplotlib，支持数据可视化
- **任务体系**：3阶梯度任务（L1模仿巩固、L2应用拆解、L3综合实战）
- **进度保存**：使用localStorage持久化保存学习进度
- **响应式设计**：支持PC和移动设备
- **深色/浅色模式**：支持主题切换

### 技术栈
- **前端框架**：React 18 + TypeScript
- **状态管理**：Zustand
- **代码编辑器**：Monaco Editor
- **Python运行时**：Pyodide 0.29.3
- **样式框架**：Tailwind CSS 4.2
- **路由管理**：React Router 7.14
- **构建工具**：Vite 5.0

## 📦 快速开始

### 环境要求
- Node.js 16.0 或更高版本
- npm 7.0 或更高版本

### 安装依赖
```bash
npm install
```

### 开发模式
```bash
npm run dev
```

应用将在 `http://localhost:5173` 启动

### 构建生产版本
```bash
npm run build
```

构建产物将生成在 `dist/` 目录

### 预览生产版本
```bash
npm run preview
```

## 📁 项目结构

```
├── src/
│   ├── pages/           # 页面组件
│   │   ├── Home.tsx     # 首页
│   │   ├── CodeEditor.tsx  # 代码编辑器
│   │   ├── CourseList.tsx  # 课程列表
│   │   ├── CourseDetail.tsx # 课程详情
│   │   ├── MaterialList.tsx # 资料列表
│   │   ├── MaterialDetail.tsx # 资料详情
│   │   └── About.tsx    # 关于页面
│   ├── store/           # 状态管理
│   │   ├── taskStore.ts # 任务状态管理
│   │   ├── courseStore.ts # 课程状态管理
│   │   ├── materialStore.ts # 资料状态管理
│   │   └── themeStore.ts # 主题状态管理
│   ├── types/           # TypeScript类型定义
│   ├── assets/          # 静态资源
│   ├── components/      # 通用组件
│   ├── App.tsx          # 应用入口
│   └── main.tsx         # 主文件
├── public/              # 公共资源
├── dist/                # 构建产物
├── package.json         # 项目配置
├── vite.config.ts       # Vite配置
├── tsconfig.json        # TypeScript配置
└── tailwind.config.js   # Tailwind配置
```

## 🌐 部署指南

### 部署到Cloudflare Pages
1. 登录 Cloudflare 账户
2. 选择 "Pages" -> "Create a project"
3. 连接 GitHub 仓库
4. 配置构建设置：
   - **Framework**: None
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
5. 点击 "Save and Deploy"

### 部署到其他静态托管服务
- **Vercel**: 类似Cloudflare Pages的配置
- **Netlify**: 配置构建命令为 `npm run build`，发布目录为 `dist`
- **GitHub Pages**: 需要添加 `gh-pages` 依赖并配置部署脚本

## 🎯 使用指南

### 1. 首页
- 查看学习进度和统计
- 浏览3阶梯度任务
- 选择任务开始学习

### 2. 代码编辑器
- 编写Python代码
- 点击 "Run" 按钮执行代码
- 查看控制台输出
- 加载内置数据集或上传CSV文件
- 查看生成的图表和数据表格

### 3. 课程中心
- 浏览课程列表
- 查看课程详情和进度
- 学习课程内容

### 4. 资料中心
- 搜索和筛选资料
- 按分类、标签查看资料
- 排序资料（最新上传、最多浏览等）

## ⚠️ 注意事项

1. **浏览器要求**：推荐使用Chrome、Firefox、Edge等现代浏览器
2. **性能考虑**：Pyodide加载较大（约15MB），首次加载可能需要一些时间
3. **代码执行**：每个代码执行有30秒超时限制
4. **内存限制**：浏览器内存有限，处理大型数据集可能会受限制
5. **网络要求**：首次使用需要联网加载Pyodide和相关包

## 🎨 功能亮点

- **零后端**：纯前端实现，无需服务器
- **离线使用**：加载后可离线运行（除首次加载外）
- **实时反馈**：代码执行结果实时显示
- **教育友好**：基于认知负荷理论和刻意练习框架设计
- **数据可视化**：内置Matplotlib支持图表生成
- **数据持久化**：学习进度自动保存到本地

## 🤝 贡献

欢迎提交Issue和Pull Request！

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

---

**祝您学习愉快！** 🎉