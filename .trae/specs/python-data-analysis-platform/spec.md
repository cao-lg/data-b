# Python数据分析实训平台 - 产品需求文档

## Overview
- **Summary**: 一个基于纯前端技术栈的Python数据分析实训平台，支持浏览器内运行Python代码，提供课程学习、实训任务、资料中心等功能，帮助用户通过实践学习数据分析技能。
- **Purpose**: 解决传统数据分析学习中理论与实践脱节的问题，通过任务驱动的学习方式，结合认知负荷理论和刻意练习框架，提供沉浸式的学习体验。
- **Target Users**: 数据分析初学者、Python学习者、教育机构和教师。

## Goals
- 提供浏览器内运行Python代码的能力，支持pandas、numpy、matplotlib等常用数据分析库
- 构建阶梯式课程体系和实训任务，遵循认知负荷理论和刻意练习框架
- 实现响应式布局，支持深色/浅色模式，适配PC和平板设备
- 提供任务进度、代码草稿的本地持久化存储
- 确保平台可直接部署到Cloudflare Pages，无后端依赖

## Non-Goals (Out of Scope)
- 不支持用户登录和账号系统
- 不提供后端服务和数据库存储
- 不支持大型数据集处理（受浏览器内存限制）
- 不包含高级机器学习算法的深度训练
- 不提供实时协作功能

## Background & Context
- **技术栈**: React 18 + TypeScript + Zustand + Monaco Editor + Pyodide + Tailwind CSS
- **部署方式**: 纯前端静态应用，直接部署到Cloudflare Pages
- **数据持久化**: 使用localStorage存储进度和代码草稿
- **教育理论**: 基于认知负荷理论和刻意练习框架设计学习体验

## Functional Requirements
- **FR-1**: 首页导航与学习路径展示
- **FR-2**: 课程中心，包含阶梯式课程内容
- **FR-3**: 实训中心，支持浏览器内运行Python代码
- **FR-4**: 资料中心，提供速查表、代码模板等资源
- **FR-5**: 任务进度和代码草稿的本地保存
- **FR-6**: 响应式布局，支持深色/浅色模式
- **FR-7**: 支持CSV上传和内置数据集分析
- **FR-8**: 图表inline渲染和DataFrame表格格式化

## Non-Functional Requirements
- **NFR-1**: 性能要求：代码运行响应时间不超过5秒（中等复杂度任务）
- **NFR-2**: 可靠性：运行超时保护和错误友好提示
- **NFR-3**: 可用性：简洁UI，良好交互体验
- **NFR-4**: 可维护性：代码结构清晰，易于扩展
- **NFR-5**: 兼容性：支持主流现代浏览器

## Constraints
- **Technical**: 纯前端实现，依赖Pyodide运行Python，受浏览器内存限制
- **Business**: 无后端服务，所有数据存储在本地
- **Dependencies**: 依赖Pyodide、Monaco Editor等第三方库

## Assumptions
- 用户具备基本的计算机操作能力
- 用户使用现代浏览器（Chrome、Firefox、Edge等）
- 用户网络环境稳定，能够加载必要的依赖库
- 浏览器支持WebAssembly（Pyodide运行需要）

## Acceptance Criteria

### AC-1: 首页功能
- **Given**: 用户访问平台首页
- **When**: 页面加载完成
- **Then**: 显示导航栏、学习路径、最近实训快捷继续和任务进度统计
- **Verification**: `human-judgment`

### AC-2: 课程中心
- **Given**: 用户进入课程中心
- **When**: 选择一门课程
- **Then**: 显示课程内容，包括知识点精讲、可运行示例代码、小结和对应实训跳转
- **Verification**: `human-judgment`

### AC-3: 实训中心
- **Given**: 用户进入实训任务
- **When**: 编写并运行Python代码
- **Then**: 代码在浏览器内执行，显示运行结果、图表和DataFrame表格
- **Verification**: `programmatic`

### AC-4: 代码运行
- **Given**: 用户在实训编辑器中编写代码
- **When**: 点击运行按钮
- **Then**: 代码执行并显示结果，支持pandas、numpy、matplotlib等库
- **Verification**: `programmatic`

### AC-5: 进度保存
- **Given**: 用户在实训中编写代码
- **When**: 代码修改或任务完成
- **Then**: 进度和代码自动保存到localStorage
- **Verification**: `programmatic`

### AC-6: 响应式布局
- **Given**: 用户在不同设备上访问平台
- **When**: 调整浏览器窗口大小或在平板上打开
- **Then**: 页面布局自动适应，保持良好的用户体验
- **Verification**: `human-judgment`

### AC-7: 深色/浅色模式
- **Given**: 用户切换主题模式
- **When**: 点击主题切换按钮
- **Then**: 整个平台界面切换到对应的主题模式
- **Verification**: `human-judgment`

### AC-8: CSV上传
- **Given**: 用户在实训中需要分析外部数据
- **When**: 上传CSV文件
- **Then**: 文件被正确加载并可在代码中使用
- **Verification**: `programmatic`

### AC-9: 部署验证
- **Given**: 项目构建完成
- **When**: 部署到Cloudflare Pages
- **Then**: 平台正常运行，所有功能可用
- **Verification**: `programmatic`

## Open Questions
- [ ] 如何处理大型数据集的性能问题？
- [ ] 如何确保Pyodide在不同浏览器中的兼容性？
- [ ] 如何设计任务校验机制，确保用户完成质量？
- [ ] 如何优化代码运行速度，减少等待时间？