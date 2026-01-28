# Novel Script API - 使用示例

本文档提供了详细的代码示例，展示如何在不同场景下使用Novel Script API。

## 目录

1. [快速开始](#快速开始)
2. [Node.js示例](#nodejs示例)
3. [Python示例](#python示例)
4. [批量处理示例](#批量处理示例)
5. [错误处理最佳实践](#错误处理最佳实践)

---

## 快速开始

### 安装依赖（Node.js）

```bash
npm install @trpc/client @trpc/server superjson
```

### 基础配置

```typescript
import { createTRPCProxyClient, httpBatchLink } from '@trpc/client';
import type { AppRouter } from './path-to-your-router';
import superjson from 'superjson';

const client = createTRPCProxyClient<AppRouter>({
  transformer: superjson,
  links: [
    httpBatchLink({
      url: 'https://your-domain.com/api/trpc',
      headers: {
        Authorization: 'Bearer novel-script-api-token-2024',
      },
    }),
  ],
});
```

---

## Node.js示例

### 示例1：分析单个章节

```typescript
async function analyzeChapter(content: string) {
  try {
    const result = await client.novelScript.analyze.mutate({
      content: content,
    });

    console.log('✅ 分析成功');
    console.log('黄金钩子:', result.data.hook);
    console.log('冲突数量:', result.data.conflicts.length);
    
    result.data.conflicts.forEach((conflict, index) => {
      console.log(`\n冲突 ${index + 1}:`);
      console.log('  章节:', conflict.chapter);
      console.log('  事件:', conflict.event);
      console.log('  情绪:', conflict.emotion);
      console.log('  视觉:', conflict.visual);
    });

    return result.data;
  } catch (error) {
    console.error('❌ 分析失败:', error);
    throw error;
  }
}

// 使用示例
const novelContent = `
周东重生回到大学时代，获得了俗人系统。
在课堂上，他的同学张强来找麻烦。
周东用系统的力量轻松化解了危机。
`;

analyzeChapter(novelContent);
```

### 示例2：生成完整脚本

```typescript
async function generateFullScript(content: string, duration: number = 240) {
  try {
    const result = await client.novelScript.generateScript.mutate({
      content: content,
      duration: duration,
    });

    console.log('✅ 脚本生成成功');
    console.log('标题:', result.data.title);
    console.log('总时长:', result.data.segments[result.data.segments.length - 1]?.timeEnd, '秒');
    console.log('\n完整脚本:\n', result.data.script);

    // 保存脚本到文件
    const fs = require('fs');
    fs.writeFileSync('script.txt', result.data.script, 'utf-8');
    console.log('\n脚本已保存到 script.txt');

    return result.data;
  } catch (error) {
    console.error('❌ 脚本生成失败:', error);
    throw error;
  }
}

// 使用示例
generateFullScript(novelContent, 240);
```

### 示例3：生成AI绘画提示词

```typescript
async function generateArtPrompts(script: string) {
  try {
    const result = await client.novelScript.generatePrompts.mutate({
      script: script,
    });

    console.log('✅ 提示词生成成功');
    console.log('提示词数量:', result.data.prompts.length);

    result.data.prompts.forEach((prompt, index) => {
      console.log(`\n场景 ${index + 1}:`);
      console.log('  描述:', prompt.scene);
      console.log('  提示词:', prompt.prompt);
      console.log('  风格:', prompt.style);
    });

    // 保存为JSON文件
    const fs = require('fs');
    fs.writeFileSync('prompts.json', JSON.stringify(result.data.prompts, null, 2), 'utf-8');
    console.log('\n提示词已保存到 prompts.json');

    return result.data;
  } catch (error) {
    console.error('❌ 提示词生成失败:', error);
    throw error;
  }
}

// 使用示例
const sampleScript = `
各位，你们能想象吗？我就因为在课堂上多看了一眼班里的校花，
结果我的班主任竟然当着全班同学的面，直接宣布要把我开除！
`;

generateArtPrompts(sampleScript);
```

### 示例4：完整工作流

```typescript
async function completeWorkflow(novelContent: string) {
  console.log('🚀 开始批量化脚本生产工作流...\n');

  // 第一步：分析
  console.log('📊 步骤1: 分析小说章节...');
  const analysis = await client.novelScript.analyze.mutate({
    content: novelContent,
  });
  console.log('✅ 分析完成\n');

  // 第二步：生成脚本
  console.log('✍️ 步骤2: 生成解说脚本...');
  const script = await client.novelScript.generateScript.mutate({
    content: novelContent,
    duration: 240,
  });
  console.log('✅ 脚本生成完成\n');

  // 第三步：生成绘画提示词
  console.log('🎨 步骤3: 生成AI绘画提示词...');
  const prompts = await client.novelScript.generatePrompts.mutate({
    script: script.data.script,
  });
  console.log('✅ 提示词生成完成\n');

  // 汇总结果
  const result = {
    analysis: analysis.data,
    script: script.data,
    prompts: prompts.data,
  };

  // 保存完整结果
  const fs = require('fs');
  fs.writeFileSync('complete_result.json', JSON.stringify(result, null, 2), 'utf-8');
  console.log('💾 完整结果已保存到 complete_result.json');

  return result;
}

// 使用示例
completeWorkflow(novelContent);
```

---

## Python示例

### 使用requests库调用API

```python
import requests
import json

API_BASE_URL = "https://your-domain.com/api/trpc"
API_TOKEN = "novel-script-api-token-2024"

headers = {
    "Authorization": f"Bearer {API_TOKEN}",
    "Content-Type": "application/json"
}

def analyze_chapter(content: str):
    """分析小说章节"""
    url = f"{API_BASE_URL}/novelScript.analyze"
    payload = {"content": content}
    
    response = requests.post(url, json=payload, headers=headers)
    
    if response.status_code == 200:
        result = response.json()
        print("✅ 分析成功")
        print(f"黄金钩子: {result['data']['hook']}")
        return result['data']
    else:
        print(f"❌ 分析失败: {response.text}")
        return None

def generate_script(content: str, duration: int = 240):
    """生成解说脚本"""
    url = f"{API_BASE_URL}/novelScript.generateScript"
    payload = {
        "content": content,
        "duration": duration
    }
    
    response = requests.post(url, json=payload, headers=headers)
    
    if response.status_code == 200:
        result = response.json()
        print("✅ 脚本生成成功")
        print(f"标题: {result['data']['title']}")
        
        # 保存脚本
        with open('script.txt', 'w', encoding='utf-8') as f:
            f.write(result['data']['script'])
        print("脚本已保存到 script.txt")
        
        return result['data']
    else:
        print(f"❌ 脚本生成失败: {response.text}")
        return None

def generate_prompts(script: str):
    """生成AI绘画提示词"""
    url = f"{API_BASE_URL}/novelScript.generatePrompts"
    payload = {"script": script}
    
    response = requests.post(url, json=payload, headers=headers)
    
    if response.status_code == 200:
        result = response.json()
        print("✅ 提示词生成成功")
        print(f"提示词数量: {len(result['data']['prompts'])}")
        
        # 保存为JSON
        with open('prompts.json', 'w', encoding='utf-8') as f:
            json.dump(result['data']['prompts'], f, ensure_ascii=False, indent=2)
        print("提示词已保存到 prompts.json")
        
        return result['data']
    else:
        print(f"❌ 提示词生成失败: {response.text}")
        return None

# 使用示例
if __name__ == "__main__":
    novel_content = """
    周东重生回到大学时代，获得了俗人系统。
    在课堂上，他的同学张强来找麻烦。
    周东用系统的力量轻松化解了危机。
    """
    
    # 完整工作流
    print("🚀 开始批量化脚本生产工作流...\n")
    
    analysis = analyze_chapter(novel_content)
    script = generate_script(novel_content)
    
    if script:
        prompts = generate_prompts(script['script'])
    
    print("\n✅ 工作流完成！")
```

---

## 批量处理示例

### 批量处理多个章节

```typescript
async function batchProcessChapters(chapters: string[]) {
  const results = [];

  for (let i = 0; i < chapters.length; i++) {
    console.log(`\n处理第 ${i + 1}/${chapters.length} 章...`);
    
    try {
      // 分析
      const analysis = await client.novelScript.analyze.mutate({
        content: chapters[i],
      });

      // 生成脚本
      const script = await client.novelScript.generateScript.mutate({
        content: chapters[i],
        duration: 240,
      });

      // 生成提示词
      const prompts = await client.novelScript.generatePrompts.mutate({
        script: script.data.script,
      });

      results.push({
        chapter: i + 1,
        analysis: analysis.data,
        script: script.data,
        prompts: prompts.data,
      });

      console.log(`✅ 第 ${i + 1} 章处理完成`);

      // 避免请求过快，添加延迟
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error(`❌ 第 ${i + 1} 章处理失败:`, error);
      results.push({
        chapter: i + 1,
        error: error.message,
      });
    }
  }

  // 保存批量结果
  const fs = require('fs');
  fs.writeFileSync('batch_results.json', JSON.stringify(results, null, 2), 'utf-8');
  console.log('\n💾 批量结果已保存到 batch_results.json');

  return results;
}

// 使用示例
const chapters = [
  "第一章内容...",
  "第二章内容...",
  "第三章内容...",
];

batchProcessChapters(chapters);
```

---

## 错误处理最佳实践

### 完善的错误处理

```typescript
async function robustApiCall(content: string) {
  const maxRetries = 3;
  let attempt = 0;

  while (attempt < maxRetries) {
    try {
      const result = await client.novelScript.analyze.mutate({
        content: content,
      });
      
      return result.data;
    } catch (error) {
      attempt++;
      
      if (error.code === 'UNAUTHORIZED') {
        console.error('❌ 认证失败，请检查API Token');
        throw error;
      }
      
      if (error.code === 'BAD_REQUEST') {
        console.error('❌ 请求参数错误:', error.message);
        throw error;
      }
      
      if (attempt < maxRetries) {
        console.log(`⚠️ 请求失败，${2 ** attempt}秒后重试 (${attempt}/${maxRetries})...`);
        await new Promise(resolve => setTimeout(resolve, 2 ** attempt * 1000));
      } else {
        console.error('❌ 达到最大重试次数，请求失败');
        throw error;
      }
    }
  }
}
```

### 超时处理

```typescript
async function apiCallWithTimeout(content: string, timeoutMs: number = 30000) {
  const timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => reject(new Error('请求超时')), timeoutMs);
  });

  const apiPromise = client.novelScript.analyze.mutate({
    content: content,
  });

  try {
    const result = await Promise.race([apiPromise, timeoutPromise]);
    return result;
  } catch (error) {
    if (error.message === '请求超时') {
      console.error('❌ API请求超时');
    }
    throw error;
  }
}
```

---

## 总结

以上示例涵盖了Novel Script API的主要使用场景。根据您的具体需求，可以灵活组合这些示例代码。

如有问题，请参考 [API文档](./API_DOCUMENTATION.md) 或联系技术支持。
