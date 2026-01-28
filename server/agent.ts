import { invokeLLM } from "./_core/llm";

/**
 * 智能Agent - 用于自动化小说抓取和内容处理
 */

export interface AgentTask {
  type: 'fetch_novel' | 'parse_chapters' | 'extract_content';
  input: any;
  context?: string;
}

export interface AgentResult {
  success: boolean;
  data?: any;
  error?: string;
  reasoning?: string;
}

/**
 * Agent核心引擎 - 使用LLM进行智能决策和内容提取
 */
export class NovelAgent {
  /**
   * 识别小说平台
   */
  async identifyPlatform(url: string): Promise<{
    platform: string;
    bookId?: string;
    reasoning: string;
  }> {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "你是一个小说平台识别专家。根据URL识别小说平台类型，并提取书籍ID。"
        },
        {
          role: "user",
          content: `请识别以下URL属于哪个小说平台，并提取书籍ID：\n\n${url}\n\n请以JSON格式返回：{"platform": "平台名称", "bookId": "书籍ID", "reasoning": "识别理由"}`
        }
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "platform_identification",
          strict: true,
          schema: {
            type: "object",
            properties: {
              platform: {
                type: "string",
                description: "平台名称，如：fanqie（番茄小说）、taobao（淘宝阅读）、qidian（起点中文网）、unknown（未知）"
              },
              bookId: {
                type: "string",
                description: "从URL中提取的书籍ID"
              },
              reasoning: {
                type: "string",
                description: "识别的理由"
              }
            },
            required: ["platform", "bookId", "reasoning"],
            additionalProperties: false
          }
        }
      }
    });

    const content = response.choices[0]?.message?.content;
    if (!content || typeof content !== 'string') {
      throw new Error('LLM返回内容为空或格式错误');
    }

    return JSON.parse(content);
  }

  /**
   * 从HTML中智能提取章节列表
   */
  async extractChapters(html: string, url: string): Promise<{
    chapters: Array<{
      title: string;
      url: string;
      chapterNumber?: number;
    }>;
    reasoning: string;
  }> {
    // 简化HTML，只保留关键部分
    const simplifiedHtml = this.simplifyHtml(html);

    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "你是一个网页内容解析专家。从HTML中提取小说章节列表，包括章节标题和链接。"
        },
        {
          role: "user",
          content: `请从以下HTML中提取小说章节列表。基础URL是：${url}\n\nHTML片段：\n${simplifiedHtml.substring(0, 8000)}\n\n请返回JSON格式：{"chapters": [{"title": "章节标题", "url": "完整URL", "chapterNumber": 章节号}], "reasoning": "提取逻辑说明"}`
        }
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "chapter_extraction",
          strict: true,
          schema: {
            type: "object",
            properties: {
              chapters: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    url: { type: "string" },
                    chapterNumber: { type: "number" }
                  },
                  required: ["title", "url"],
                  additionalProperties: false
                }
              },
              reasoning: { type: "string" }
            },
            required: ["chapters", "reasoning"],
            additionalProperties: false
          }
        }
      }
    });

    const content = response.choices[0]?.message?.content;
    if (!content || typeof content !== 'string') {
      throw new Error('LLM返回内容为空或格式错误');
    }

    return JSON.parse(content);
  }

  /**
   * 从HTML中智能提取章节正文内容
   */
  async extractContent(html: string, chapterTitle: string): Promise<{
    content: string;
    title: string;
    reasoning: string;
  }> {
    // 简化HTML
    const simplifiedHtml = this.simplifyHtml(html);

    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "你是一个小说内容提取专家。从HTML中提取小说章节的正文内容，去除广告、导航等无关内容。"
        },
        {
          role: "user",
          content: `请从以下HTML中提取章节"${chapterTitle}"的正文内容。\n\nHTML片段：\n${simplifiedHtml.substring(0, 10000)}\n\n要求：\n1. 只提取正文内容，去除广告、导航、评论等\n2. 保持段落结构\n3. 返回JSON格式：{"content": "正文内容", "title": "章节标题", "reasoning": "提取逻辑"}`
        }
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "content_extraction",
          strict: true,
          schema: {
            type: "object",
            properties: {
              content: { type: "string", description: "章节正文内容" },
              title: { type: "string", description: "章节标题" },
              reasoning: { type: "string", description: "提取逻辑说明" }
            },
            required: ["content", "title", "reasoning"],
            additionalProperties: false
          }
        }
      }
    });

    const content = response.choices[0]?.message?.content;
    if (!content || typeof content !== 'string') {
      throw new Error('LLM返回内容为空或格式错误');
    }

    return JSON.parse(content);
  }

  /**
   * 简化HTML，移除脚本、样式等无关内容
   */
  private simplifyHtml(html: string): string {
    return html
      // 移除script标签
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      // 移除style标签
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
      // 移除注释
      .replace(/<!--[\s\S]*?-->/g, '')
      // 移除多余的空白
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * 构建完整的URL
   */
  buildFullUrl(baseUrl: string, relativeUrl: string): string {
    if (relativeUrl.startsWith('http')) {
      return relativeUrl;
    }

    const base = new URL(baseUrl);
    
    if (relativeUrl.startsWith('/')) {
      return `${base.protocol}//${base.host}${relativeUrl}`;
    }

    return `${base.protocol}//${base.host}${base.pathname}${relativeUrl}`;
  }
}

/**
 * 网页抓取工具 - 使用fetch获取网页内容
 */
export class WebFetcher {
  private headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
    'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
  };

  async fetchPage(url: string): Promise<string> {
    try {
      const response = await fetch(url, {
        headers: this.headers,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.text();
    } catch (error: any) {
      throw new Error(`网页抓取失败: ${error.message}`);
    }
  }

  async fetchWithRetry(url: string, maxRetries: number = 3): Promise<string> {
    let lastError: Error | null = null;

    for (let i = 0; i < maxRetries; i++) {
      try {
        return await this.fetchPage(url);
      } catch (error: any) {
        lastError = error;
        if (i < maxRetries - 1) {
          // 等待后重试
          await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
        }
      }
    }

    throw lastError || new Error('网页抓取失败');
  }
}
