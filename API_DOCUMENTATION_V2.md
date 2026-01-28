# Novel Script API - 完整文档 v2.0

## 概述

Novel Script API 是一个基于AI的小说解说视频脚本生成服务，提供从小说抓取到脚本生成的完整工作流。

**新增功能（v2.0）**：
- 🤖 智能Agent - 自动识别小说平台并抓取章节内容
- 🔄 完整工作流 - 一键完成从抓取到生成的全流程
- 🌐 多平台支持 - 自动适配不同小说网站的结构

## 基础信息

- **Base URL**: `https://your-domain.com/api/trpc`
- **认证方式**: Bearer Token
- **默认Token**: `novel-script-api-token-2024`（生产环境请修改）

## API端点

### 1. 分析小说章节 (`novelScript.analyze`)

分析小说内容，提取核心冲突和爽点。

**请求参数**:
```typescript
{
  content: string  // 小说章节内容
}
```

**响应**:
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

---

### 2. 生成解说脚本 (`novelScript.generateScript`)

生成3-4分钟的完整解说脚本。

**请求参数**:
```typescript
{
  content: string,      // 小说章节内容
  duration?: number     // 脚本时长（秒），默认240，范围180-300
}
```

**响应**:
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

---

### 3. 生成AI绘画提示词 (`novelScript.generatePrompts`)

为脚本生成配套的AI绘画提示词。

**请求参数**:
```typescript
{
  script: string  // 解说脚本内容
}
```

**响应**:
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

---

### 4. 🆕 自动抓取小说 (`novelScript.fetchNovel`)

智能抓取小说章节内容。

**请求参数**:
```typescript
{
  url: string,              // 小说页面URL
  startChapter?: number,    // 起始章节号（可选）
  endChapter?: number,      // 结束章节号（可选）
  maxChapters?: number      // 最大抓取章节数，默认10，最大50
}
```

**响应**:
```typescript
{
  success: true,
  data: {
    platform: string,        // 识别的平台名称
    totalChapters: number,   // 总章节数
    fetchedChapters: number, // 成功抓取的章节数
    chapters: Array<{
      title: string,         // 章节标题
      content: string,       // 章节内容
      url: string,          // 章节URL
      chapterNumber?: number // 章节号
    }>
  }
}
```

**特性**:
- 🤖 自动识别小说平台（番茄、淘宝阅读、起点等）
- 🧠 智能解析网页结构，提取章节列表和正文
- 🔄 自动重试机制，提高抓取成功率
- ⏱️ 自动延迟避免请求过快

---

### 5. 🆕 一键生成完整工作流 (`novelScript.generateAll`)

从URL到完整脚本的一站式服务。

**请求参数**:
```typescript
{
  url: string,              // 小说页面URL
  startChapter?: number,    // 起始章节号（可选）
  endChapter?: number,      // 结束章节号（可选）
  maxChapters?: number,     // 最大处理章节数，默认3，最大10
  scriptDuration?: number   // 脚本时长（秒），默认240
}
```

**响应**:
```typescript
{
  success: true,
  data: {
    platform: string,        // 平台名称
    chaptersProcessed: number, // 处理的章节数
    analysis: {              // 内容分析结果
      hook: string,
      conflicts: Array<...>,
      characterTraits: string[]
    },
    script: {                // 生成的脚本
      title: string,
      script: string,
      segments: Array<...>
    },
    prompts: {               // AI绘画提示词
      prompts: Array<...>
    }
  }
}
```

**工作流程**:
1. 🔍 识别平台并抓取章节
2. 📊 分析内容提取爽点
3. ✍️ 生成完整解说脚本
4. 🎨 生成AI绘画提示词

---

## 使用示例

### 基础用法（分步调用）

```typescript
import { createTRPCProxyClient, httpBatchLink } from '@trpc/client';

const client = createTRPCProxyClient<AppRouter>({
  links: [
    httpBatchLink({
      url: 'https://your-domain.com/api/trpc',
      headers: {
        Authorization: 'Bearer your-token',
      },
    }),
  ],
});

// 1. 分析内容
const analysis = await client.novelScript.analyze.mutate({
  content: novelContent,
});

// 2. 生成脚本
const script = await client.novelScript.generateScript.mutate({
  content: novelContent,
  duration: 240,
});

// 3. 生成提示词
const prompts = await client.novelScript.generatePrompts.mutate({
  script: script.data.script,
});
```

### 🆕 智能抓取用法

```typescript
// 抓取小说章节
const novel = await client.novelScript.fetchNovel.mutate({
  url: 'https://example.com/novel/123',
  startChapter: 11,
  endChapter: 13,
});

// 使用抓取的内容生成脚本
for (const chapter of novel.data.chapters) {
  const script = await client.novelScript.generateScript.mutate({
    content: chapter.content,
  });
  console.log(script.data.script);
}
```

### 🆕 一键生成用法

```typescript
// 最简单的方式 - 一次调用完成所有工作
const result = await client.novelScript.generateAll.mutate({
  url: 'https://example.com/novel/123',
  maxChapters: 3,
  scriptDuration: 240,
});

console.log('平台:', result.data.platform);
console.log('分析:', result.data.analysis);
console.log('脚本:', result.data.script.script);
console.log('提示词:', result.data.prompts.prompts);
```

---

## 错误处理

所有端点都遵循统一的错误响应格式：

```typescript
{
  error: {
    code: string,      // 错误代码
    message: string    // 错误描述
  }
}
```

**常见错误代码**:
- `UNAUTHORIZED`: 认证失败
- `BAD_REQUEST`: 参数验证失败
- `NOT_FOUND`: 未找到资源（如章节列表为空）
- `INTERNAL_SERVER_ERROR`: 服务器内部错误

---

## 性能指标

### 平均响应时间

| 端点 | 响应时间 | 说明 |
|------|---------|------|
| analyze | ~7秒 | 依赖LLM处理速度 |
| generateScript | ~15秒 | 依赖LLM处理速度 |
| generatePrompts | ~6秒 | 依赖LLM处理速度 |
| fetchNovel | ~10-30秒 | 取决于章节数量 |
| generateAll | ~40-60秒 | 完整工作流 |

### 优化建议

1. **批量处理**: 使用`fetchNovel`一次抓取多个章节，然后批量生成脚本
2. **异步处理**: 对于大量章节，考虑使用任务队列异步处理
3. **缓存策略**: 对相同内容的分析结果进行缓存
4. **并发控制**: 避免同时发起过多请求

---

## 最佳实践

### 1. 内容长度控制

- 单次分析的内容建议控制在 5000-15000 字
- 过长的内容可能导致LLM响应变慢或超时
- 可以先进行内容精简再调用API

### 2. 章节分组策略

- 通常 3-5 章内容可以浓缩成一集 1-2 分钟的视频
- 使用`maxChapters`参数控制每次处理的章节数
- 保持每集的故事完整性和情绪曲线

### 3. 错误重试

```typescript
async function fetchWithRetry(url: string, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await client.novelScript.fetchNovel.mutate({ url });
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(r => setTimeout(r, 1000 * (i + 1)));
    }
  }
}
```

### 4. 平台适配

Agent会自动识别以下平台：
- 番茄小说 (fanqie)
- 淘宝阅读 (taobao)
- 起点中文网 (qidian)
- 其他平台 (unknown)

对于未知平台，Agent会尽力解析，但可能需要手动调整。

---

## 安全建议

1. **修改默认Token**: 在生产环境中务必修改默认的API Token
2. **HTTPS**: 始终使用HTTPS传输敏感数据
3. **速率限制**: 考虑添加速率限制防止滥用
4. **日志监控**: 记录API调用日志，监控异常行为

---

## 更新日志

### v2.0 (2026-01-28)
- 🆕 新增智能Agent功能
- 🆕 新增`fetchNovel`端点 - 自动抓取小说
- 🆕 新增`generateAll`端点 - 一键生成完整工作流
- 🤖 支持多平台自动识别和适配
- 📈 优化LLM提示词，提升生成质量

### v1.0 (2026-01-28)
- ✅ 初始版本发布
- ✅ 实现`analyze`端点
- ✅ 实现`generateScript`端点
- ✅ 实现`generatePrompts`端点
- ✅ Bearer Token认证
- ✅ 完整的测试覆盖

---

## 技术支持

如有问题或建议，请联系技术支持团队。
