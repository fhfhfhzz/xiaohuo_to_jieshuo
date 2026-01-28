# Novel Script AI - 小说解说脚本生成平台

AI驱动的小说解说脚本自动化生成平台，支持智能内容分析、脚本创作和AI绘画提示词生成。

## 功能特性

### 核心功能
- **智能内容分析**：自动提取小说章节的核心冲突、爽点和情绪价值
- **脚本自动生成**：基于LLM生成3-4分钟的完整解说脚本，包含黄金开头和悬念结尾
- **AI绘画提示词**：自动生成配套的英文AI绘画提示词（都市动漫风格）
- **一键生成**：粘贴章节内容即可完成分析→脚本→提示词的完整工作流

### Web管理界面
- 📝 直观的文本输入界面
- 🚀 实时进度展示
- 📊 结果预览和导出（Markdown/JSON）
- 📜 历史记录管理
- 🎨 现代化渐变色设计

## 技术栈

### 后端
- **框架**：Express + tRPC
- **AI能力**：集成LLM进行智能分析和内容生成
- **认证**：Bearer Token认证
- **数据库**：MySQL + Drizzle ORM

### 前端
- **框架**：React 19 + Vite
- **UI组件**：shadcn/ui + Tailwind CSS 4
- **状态管理**：TanStack Query + tRPC React
- **路由**：Wouter

## 快速开始

### 环境要求
- Node.js 22+
- pnpm 10+
- MySQL 8+

### 安装依赖
```bash
pnpm install
```

### 配置环境变量
创建 `.env` 文件并配置以下变量：
```env
# API认证Token
API_TOKEN=your-api-token-here

# 数据库连接
DATABASE_URL=mysql://user:password@localhost:3306/novel_script

# LLM配置（如果使用自定义LLM）
BUILT_IN_FORGE_API_KEY=your-llm-api-key
BUILT_IN_FORGE_API_URL=your-llm-api-url
```

### 数据库迁移
```bash
pnpm db:push
```

### 启动开发服务器
```bash
pnpm dev
```

访问 `http://localhost:3000` 查看应用。

### 构建生产版本
```bash
pnpm build
pnpm start
```

## API文档

### 认证
所有API端点都需要Bearer Token认证：
```
Authorization: Bearer your-api-token
```

### 核心端点

#### 1. 分析章节内容
```typescript
POST /api/trpc/novelScript.analyze
{
  "content": "小说章节内容..."
}
```

#### 2. 生成解说脚本
```typescript
POST /api/trpc/novelScript.generateScript
{
  "content": "小说章节内容...",
  "duration": 240
}
```

#### 3. 生成AI绘画提示词
```typescript
POST /api/trpc/novelScript.generatePrompts
{
  "script": "解说脚本内容..."
}
```

#### 4. 一键生成（推荐）
```typescript
POST /api/trpc/novelScript.generateAll
{
  "content": "小说章节内容...",
  "title": "第11-13章",
  "duration": 240
}
```

## 项目结构

```
├── client/                 # 前端代码
│   ├── src/
│   │   ├── pages/         # 页面组件
│   │   ├── components/    # UI组件
│   │   └── lib/           # 工具函数
│   └── public/            # 静态资源
├── server/                # 后端代码
│   ├── routers.ts         # tRPC路由
│   ├── db.ts              # 数据库查询
│   └── _core/             # 核心功能
├── drizzle/               # 数据库schema
└── shared/                # 共享类型
```

## 使用示例

### 1. 准备小说内容
复制3-5章的小说内容（建议800-2000字）

### 2. 粘贴到生成页面
- 打开Web界面
- 点击"生成脚本"
- 粘贴章节内容
- 输入章节标题（可选）
- 调整脚本时长（180-300秒）

### 3. 一键生成
点击"开始生成"按钮，等待40-60秒

### 4. 查看结果
- 内容分析（黄金钩子、核心冲突、主角特质）
- 完整解说脚本（3-4分钟，第一人称）
- AI绘画提示词（英文，都市动漫风格）

### 5. 导出使用
- 导出为Markdown文件
- 导出为JSON格式
- 查看历史记录

## 测试

### 运行单元测试
```bash
pnpm test
```

### 测试覆盖
- ✅ API认证测试
- ✅ 内容分析测试
- ✅ 脚本生成测试
- ✅ 提示词生成测试
- ✅ 完整工作流测试

## 部署

### 使用Manus平台（推荐）
项目已集成Manus平台，支持一键部署和自定义域名。

### 手动部署
1. 构建项目：`pnpm build`
2. 配置环境变量
3. 启动服务：`pnpm start`
4. 配置反向代理（Nginx/Caddy）

## 贡献指南

欢迎提交Issue和Pull Request！

### 开发流程
1. Fork本仓库
2. 创建功能分支：`git checkout -b feature/your-feature`
3. 提交更改：`git commit -m 'Add some feature'`
4. 推送分支：`git push origin feature/your-feature`
5. 提交Pull Request

## 许可证

MIT License

## 联系方式

- GitHub: https://github.com/fhfhfhzz/xiaohuo_to_jieshuo
- Issues: https://github.com/fhfhfhzz/xiaohuo_to_jieshuo/issues

## 致谢

- 感谢Manus平台提供的开发和部署支持
- 感谢所有贡献者的付出
