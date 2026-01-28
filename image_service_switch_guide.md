# 图片生成服务切换指南

## 📋 架构设计

当前项目采用了**分层架构**，使得切换图片生成服务非常简单：

```
业务层 (routers.ts)
    ↓ 调用
服务层 (imageService.ts) 
    ↓ 调用
底层实现 (_core/imageGeneration.ts) ← 只需修改这一层
```

## 🔧 切换到 DALL-E

### 方案1：使用OpenAI官方API

**步骤1：修改 `server/_core/imageGeneration.ts`**

```typescript
import { storagePut } from "server/storage";

export type GenerateImageOptions = {
  prompt: string;
  size?: "1024x1024" | "1792x1024" | "1024x1792"; // DALL-E 3支持的尺寸
  quality?: "standard" | "hd";
  style?: "vivid" | "natural";
};

export type GenerateImageResponse = {
  url?: string;
};

export async function generateImage(
  options: GenerateImageOptions
): Promise<GenerateImageResponse> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  // 调用OpenAI DALL-E 3 API
  const response = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "dall-e-3",
      prompt: options.prompt,
      n: 1,
      size: options.size || "1792x1024", // 16:9 比例
      quality: options.quality || "standard",
      style: options.style || "vivid",
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`DALL-E API failed: ${error.error?.message || response.statusText}`);
  }

  const result = await response.json();
  const imageUrl = result.data[0].url;

  // 下载图片并上传到S3（可选，保证URL永久有效）
  const imageResponse = await fetch(imageUrl);
  const buffer = Buffer.from(await imageResponse.arrayBuffer());
  
  const { url } = await storagePut(
    `generated/${Date.now()}.png`,
    buffer,
    "image/png"
  );

  return { url };
}
```

**步骤2：添加环境变量**

使用 `webdev_request_secrets` 工具请求用户提供：
- `OPENAI_API_KEY`: OpenAI API密钥

**步骤3：调整提示词（可选）**

修改 `server/imageService.ts` 中的提示词格式，适配DALL-E的风格：

```typescript
// DALL-E更喜欢详细的自然语言描述
const fullPrompt = `Create a high-quality anime-style background image in 16:9 aspect ratio. 
Scene: ${promptData.scene}
Description: ${promptData.prompt}
Style: ${promptData.style}
Requirements: No characters, pure background, cinematic lighting, detailed environment`;
```

---

## 🔧 切换到 Stable Diffusion

### 方案2：使用Stability AI API

**步骤1：修改 `server/_core/imageGeneration.ts`**

```typescript
import { storagePut } from "server/storage";

export async function generateImage(
  options: GenerateImageOptions
): Promise<GenerateImageResponse> {
  const apiKey = process.env.STABILITY_API_KEY;
  if (!apiKey) {
    throw new Error("STABILITY_API_KEY is not configured");
  }

  const response = await fetch(
    "https://api.stability.ai/v2beta/stable-image/generate/sd3",
    {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Accept": "image/*",
      },
      body: JSON.stringify({
        prompt: options.prompt,
        aspect_ratio: "16:9",
        output_format: "png",
        model: "sd3-large",
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Stability API failed: ${response.statusText}`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  
  const { url } = await storagePut(
    `generated/${Date.now()}.png`,
    buffer,
    "image/png"
  );

  return { url };
}
```

**步骤2：添加环境变量**
- `STABILITY_API_KEY`: Stability AI API密钥

---

## 🔧 切换到 Midjourney (通过第三方API)

### 方案3：使用Midjourney API代理服务

```typescript
export async function generateImage(
  options: GenerateImageOptions
): Promise<GenerateImageResponse> {
  const apiKey = process.env.MIDJOURNEY_API_KEY;
  const apiUrl = process.env.MIDJOURNEY_API_URL; // 第三方代理服务地址

  // 1. 提交生成任务
  const submitResponse = await fetch(`${apiUrl}/imagine`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      prompt: options.prompt + " --ar 16:9 --style raw --v 6",
    }),
  });

  const { task_id } = await submitResponse.json();

  // 2. 轮询等待生成完成
  let imageUrl: string | null = null;
  for (let i = 0; i < 60; i++) {
    await new Promise(resolve => setTimeout(resolve, 5000)); // 等待5秒
    
    const statusResponse = await fetch(`${apiUrl}/task/${task_id}`, {
      headers: { "Authorization": `Bearer ${apiKey}` },
    });
    
    const status = await statusResponse.json();
    if (status.status === "completed") {
      imageUrl = status.image_url;
      break;
    }
  }

  if (!imageUrl) {
    throw new Error("Midjourney generation timeout");
  }

  // 3. 下载并保存到S3
  const imageResponse = await fetch(imageUrl);
  const buffer = Buffer.from(await imageResponse.arrayBuffer());
  
  const { url } = await storagePut(
    `generated/${Date.now()}.png`,
    buffer,
    "image/png"
  );

  return { url };
}
```

---

## 📊 不同服务对比

| 服务 | 优点 | 缺点 | 成本 | 速度 |
|------|------|------|------|------|
| **Manus内置 (nano_banana)** | 无需配置，开箱即用 | 受平台限制 | 已包含 | 10-20秒 |
| **DALL-E 3** | 质量高，理解力强 | 成本较高 | $0.04/张(标准) | 10-30秒 |
| **Stable Diffusion** | 成本低，可控性强 | 需要调参 | $0.01-0.03/张 | 5-15秒 |
| **Midjourney** | 艺术性最强 | 需要代理，异步 | $0.05-0.10/张 | 30-60秒 |

---

## ✅ 推荐切换流程

### 最小改动方案（推荐）

**只需修改1个文件：`server/_core/imageGeneration.ts`**

1. 保持函数签名不变：`generateImage(options) => Promise<{url}>`
2. 修改内部实现：替换API调用逻辑
3. 添加环境变量：使用 `webdev_request_secrets` 请求API密钥
4. 测试验证：运行 `pnpm test image-generation.test.ts`

**其他文件无需修改：**
- ✅ `server/imageService.ts` - 无需修改
- ✅ `server/routers.ts` - 无需修改
- ✅ `client/src/pages/Generate.tsx` - 无需修改

---

## 🔄 多服务支持方案

如果想同时支持多个图片生成服务，可以这样设计：

```typescript
// server/_core/imageGeneration.ts
export type ImageProvider = "manus" | "dalle" | "stability" | "midjourney";

export async function generateImage(
  options: GenerateImageOptions & { provider?: ImageProvider }
): Promise<GenerateImageResponse> {
  const provider = options.provider || process.env.IMAGE_PROVIDER || "manus";
  
  switch (provider) {
    case "dalle":
      return generateWithDALLE(options);
    case "stability":
      return generateWithStability(options);
    case "midjourney":
      return generateWithMidjourney(options);
    case "manus":
    default:
      return generateWithManus(options);
  }
}
```

然后在前端添加服务选择器，让用户自己选择使用哪个服务。

---

## 📝 总结

**核心优势：**
- 只需修改 `server/_core/imageGeneration.ts` 一个文件
- 业务逻辑层完全解耦，无需改动
- 支持快速A/B测试不同服务的效果
- 可以轻松实现多服务并存

**切换成本：**
- 代码修改：< 50行
- 测试时间：< 10分钟
- 上线风险：极低（接口签名不变）
