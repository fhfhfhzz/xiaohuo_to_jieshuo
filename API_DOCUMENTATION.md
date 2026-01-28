# Novel Script API 文档

## 概述

Novel Script API 是一个用于将小说章节内容转换为短视频解说脚本的智能服务。它提供三个核心端点，帮助内容创作者快速生成高质量的视频脚本。

## 基础信息

- **Base URL**: `https://your-domain.com/api/trpc`
- **认证方式**: Bearer Token
- **内容类型**: `application/json`

## 认证

所有API请求都需要在请求头中包含Bearer Token：

```
Authorization: Bearer your-api-token-here
```

默认Token: `novel-script-api-token-2024`（可通过环境变量 `API_TOKEN` 自定义）

## API端点

### 1. 分析小说章节 (analyze)

分析小说章节内容，提取核心冲突、爽点和情绪价值。

**端点**: `novelScript.analyze`

**请求参数**:
```typescript
{
  content: string  // 小说章节内容（必填）
}
```

**响应格式**:
```typescript
{
  success: true,
  data: {
    hook: string,              // 黄金3秒钩子
    conflicts: Array<{
      chapter: string,         // 章节
      event: string,          // 冲突事件
      emotion: string,        // 情绪价值
      visual: string          // 视觉建议
    }>,
    characterTraits: string[] // 主角人设魅力点
  }
}
```

**示例请求** (使用 tRPC 客户端):
```typescript
const result = await trpc.novelScript.analyze.mutate({
  content: "周东重生回到大学时代，获得了俗人系统..."
});
```

**示例请求** (使用 HTTP):
```bash
curl -X POST https://your-domain.com/api/trpc/novelScript.analyze \
  -H "Authorization: Bearer novel-script-api-token-2024" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "周东重生回到大学时代，获得了俗人系统..."
  }'
```

---

### 2. 生成解说脚本 (generateScript)

根据小说章节内容生成完整的3-4分钟解说脚本。

**端点**: `novelScript.generateScript`

**请求参数**:
```typescript
{
  content: string,    // 小说章节内容（必填）
  duration?: number   // 脚本时长（秒），默认240秒，范围180-300
}
```

**响应格式**:
```typescript
{
  success: true,
  data: {
    title: string,     // 脚本标题
    script: string,    // 完整的解说文案（第一人称）
    segments: Array<{
      timeStart: number,  // 开始时间（秒）
      timeEnd: number,    // 结束时间（秒）
      text: string,       // 该片段的解说文案
      emotion: string     // 情绪标签
    }>
  }
}
```

**示例请求** (使用 tRPC 客户端):
```typescript
const result = await trpc.novelScript.generateScript.mutate({
  content: "周东重生回到大学时代，获得了俗人系统...",
  duration: 240
});
```

**示例请求** (使用 HTTP):
```bash
curl -X POST https://your-domain.com/api/trpc/novelScript.generateScript \
  -H "Authorization: Bearer novel-script-api-token-2024" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "周东重生回到大学时代，获得了俗人系统...",
    "duration": 240
  }'
```

---

### 3. 生成AI绘画提示词 (generatePrompts)

根据解说脚本生成对应的AI绘画提示词（英文，都市动漫风格）。

**端点**: `novelScript.generatePrompts`

**请求参数**:
```typescript
{
  script: string  // 解说脚本内容（必填）
}
```

**响应格式**:
```typescript
{
  success: true,
  data: {
    prompts: Array<{
      scene: string,   // 场景描述（中文）
      prompt: string,  // AI绘画提示词（英文）
      style: string    // 画面风格标签
    }>
  }
}
```

**示例请求** (使用 tRPC 客户端):
```typescript
const result = await trpc.novelScript.generatePrompts.mutate({
  script: "各位，你们能想象吗？我就因为在课堂上多看了一眼班里的校花..."
});
```

**示例请求** (使用 HTTP):
```bash
curl -X POST https://your-domain.com/api/trpc/novelScript.generatePrompts \
  -H "Authorization: Bearer novel-script-api-token-2024" \
  -H "Content-Type: application/json" \
  -d '{
    "script": "各位，你们能想象吗？我就因为在课堂上多看了一眼班里的校花..."
  }'
```

---

## 错误处理

API使用标准的HTTP状态码和tRPC错误格式：

### 常见错误码

| 错误码 | 说明 |
|--------|------|
| `UNAUTHORIZED` | 缺少或无效的认证令牌 |
| `BAD_REQUEST` | 请求参数验证失败 |
| `INTERNAL_SERVER_ERROR` | 服务器内部错误（如LLM调用失败） |

### 错误响应格式

```typescript
{
  error: {
    code: string,      // 错误码
    message: string,   // 错误描述
  }
}
```

### 示例错误响应

```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Invalid API token"
  }
}
```

---

## 完整工作流示例

以下是一个完整的批量化脚本生产工作流：

```typescript
// 1. 分析小说章节
const analysis = await trpc.novelScript.analyze.mutate({
  content: novelContent
});

console.log("黄金钩子:", analysis.data.hook);
console.log("核心冲突:", analysis.data.conflicts);

// 2. 生成解说脚本
const script = await trpc.novelScript.generateScript.mutate({
  content: novelContent,
  duration: 240
});

console.log("脚本标题:", script.data.title);
console.log("完整脚本:", script.data.script);

// 3. 生成AI绘画提示词
const prompts = await trpc.novelScript.generatePrompts.mutate({
  script: script.data.script
});

console.log("绘画提示词:", prompts.data.prompts);

// 4. 使用生成的内容制作视频
// - 将 script.data.script 交给AI配音工具
// - 使用 prompts.data.prompts 生成配套画面
// - 用视频编辑软件合成最终视频
```

---

## 使用限制

- 小说内容长度建议：3-5章为一集（约5000-15000字）
- 脚本时长范围：180-300秒（3-5分钟）
- AI绘画提示词：自动生成英文，风格固定为都市动漫风格
- 解说脚本：自动采用第一人称视角

---

## 技术栈

- **框架**: Express + tRPC
- **AI能力**: 集成LLM（大语言模型）
- **认证**: Bearer Token
- **类型安全**: TypeScript + Zod

---

## 环境变量配置

在部署时，需要配置以下环境变量：

```bash
# API认证令牌（可选，默认值：novel-script-api-token-2024）
API_TOKEN=your-custom-token-here

# 其他必需的环境变量由Manus平台自动注入
```

---

## 支持与反馈

如有问题或建议，请通过以下方式联系：

- GitHub Issues: [项目地址]
- Email: [联系邮箱]

---

## 更新日志

### v1.0.0 (2026-01-28)
- ✅ 实现三个核心API端点
- ✅ 集成LLM智能内容分析
- ✅ 添加Bearer Token认证
- ✅ 提供完整的测试用例
- ✅ 生成API文档
