import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { ENV } from "./_core/env";
import { invokeLLM } from "./_core/llm";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { batchGenerateImages, type ScenePrompt } from "./imageService";

// Bearer Token 认证中间件
const authenticatedProcedure = publicProcedure.use(async ({ ctx, next }) => {
  const authHeader = ctx.req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'Missing or invalid authorization header',
    });
  }

  const token = authHeader.substring(7);
  const validToken = ENV.apiToken;
  
  if (token !== validToken) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'Invalid API token',
    });
  }

  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // 小说脚本生成API
  novelScript: router({
    // 第一步：分析与拆解
    analyze: authenticatedProcedure
      .input(z.object({
        content: z.string().min(100, "章节内容太短，至少需要100个字符"),
        title: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const prompt = `你现在是一名资深的短视频爆款拆解官。请阅读以下小说章节内容，提取出最适合做短视频解说的核心冲突和爽点。

要求：
1. 找出章节中的'黄金3秒'钩子（Hook）。
2. 梳理出2-3个情绪爆发点（如打脸、反转、震惊）。
3. 总结主角的人设魅力点。
4. 以JSON格式输出，包含以下字段：
   - hook: 黄金3秒钩子
   - conflicts: 数组，每个元素包含 {chapter, event, emotion, visual}
   - characterTraits: 主角人设魅力点数组

小说内容：
${input.content}`;

        const response = await invokeLLM({
          messages: [
            { role: "system", content: "你是一个专业的短视频内容分析专家。" },
            { role: "user", content: prompt },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "novel_analysis",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  hook: { type: "string", description: "黄金3秒钩子" },
                  conflicts: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        chapter: { type: "string", description: "章节" },
                        event: { type: "string", description: "冲突事件" },
                        emotion: { type: "string", description: "情绪价值" },
                        visual: { type: "string", description: "视觉建议" },
                      },
                      required: ["chapter", "event", "emotion", "visual"],
                      additionalProperties: false,
                    },
                  },
                  characterTraits: {
                    type: "array",
                    items: { type: "string" },
                    description: "主角人设魅力点",
                  },
                },
                required: ["hook", "conflicts", "characterTraits"],
                additionalProperties: false,
              },
            },
          },
        });

        const content = response.choices[0]?.message?.content;
        if (!content || typeof content !== 'string') {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'LLM返回内容为空或格式错误',
          });
        }

        const result = JSON.parse(content);
        return {
          success: true,
          data: result,
        };
      }),

    // 第二步：脚本创作
    generateScript: authenticatedProcedure
      .input(z.object({
        content: z.string().min(100, "章节内容太短，至少需要100个字符"),
        title: z.string().optional(),
        duration: z.number().min(180).max(300).optional().default(240),
      }))
      .mutation(async ({ input }) => {
        const prompt = `你现在是一名拥有千万粉丝的小说解说博主，擅长制作'重生/神豪/系统'类动漫解说视频。
请根据以下剧情，编写一段**${input.duration}秒（约${Math.floor(input.duration / 60)}-${Math.ceil(input.duration / 60)}分钟）**的、**剧情完整**的解说脚本。

脚本要求：
1. **第一人称叙事**：以主角'我'的视角展开，增加代入感。
2. **黄金3秒开头**：第一句话必须极其抓人，直接抛出反差或危机。
3. **节奏感**：句子要短，口语化，多用动词，避免长篇大论。
4. **完整的故事弧线**：冲突升级 → 高潮反转 → 悬念结尾。
5. **包含关键对话和细节描写**，让听众能跟上完整的故事。
6. **每个情节转折都要有情绪变化**。
7. **结尾留出强烈悬念**，引导用户点赞关注。

请以JSON格式输出，包含以下字段：
- title: 脚本标题
- script: 完整的解说文案（纯文本，第一人称）
- segments: 数组，每个元素包含 {timeStart, timeEnd, text, emotion}

小说内容：
${input.content}`;

        const response = await invokeLLM({
          messages: [
            { role: "system", content: "你是一个专业的短视频脚本创作专家。" },
            { role: "user", content: prompt },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "script_generation",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  title: { type: "string", description: "脚本标题" },
                  script: { type: "string", description: "完整的解说文案" },
                  segments: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        timeStart: { type: "integer", description: "开始时间（秒）" },
                        timeEnd: { type: "integer", description: "结束时间（秒）" },
                        text: { type: "string", description: "该片段的解说文案" },
                        emotion: { type: "string", description: "情绪标签" },
                      },
                      required: ["timeStart", "timeEnd", "text", "emotion"],
                      additionalProperties: false,
                    },
                  },
                },
                required: ["title", "script", "segments"],
                additionalProperties: false,
              },
            },
          },
        });

        const content = response.choices[0]?.message?.content;
        if (!content || typeof content !== 'string') {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'LLM返回内容为空或格式错误',
          });
        }

        const result = JSON.parse(content);
        return {
          success: true,
          data: result,
        };
      }),

    // 第三步：AI绘画提示词生成
    generatePrompts: authenticatedProcedure
      .input(z.object({
        script: z.string().min(1, "脚本内容不能为空"),
      }))
      .mutation(async ({ input }) => {
        const prompt = `请根据以下解说脚本，为关键场景生成对应的AI绘画提示词（Prompt）。

要求：
1. 风格统一为'高画质都市动漫风'（high-quality urban anime style）。
2. 突出人物的情绪表情（如：shocked, smirking, cold）。
3. 突出环境氛围（如：luxury restaurant, system interface, broken phone）。
4. 提示词必须使用英文。
5. 每个提示词应该是完整的、可直接用于AI绘画工具的描述。

请以JSON格式输出，包含以下字段：
- prompts: 数组，每个元素包含 {scene, prompt, style}

脚本内容：
${input.script}`;

        const response = await invokeLLM({
          messages: [
            { role: "system", content: "You are a professional AI art prompt engineer." },
            { role: "user", content: prompt },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "prompt_generation",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  prompts: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        scene: { type: "string", description: "场景描述（中文）" },
                        prompt: { type: "string", description: "AI绘画提示词（英文）" },
                        style: { type: "string", description: "画面风格标签" },
                      },
                      required: ["scene", "prompt", "style"],
                      additionalProperties: false,
                    },
                  },
                },
                required: ["prompts"],
                additionalProperties: false,
              },
            },
          },
        });

        const content = response.choices[0]?.message?.content;
        if (!content || typeof content !== 'string') {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'LLM返回内容为空或格式错误',
          });
        }

        const result = JSON.parse(content);
        return {
          success: true,
          data: result,
        };
      }),

    // 完整工作流：一键生成（分析 + 脚本 + 提示词）
    generateAll: authenticatedProcedure
      .input(z.object({
        content: z.string().min(100, "章节内容太短，至少需要100个字符"),
        title: z.string().optional(),
        duration: z.number().min(180).max(300).optional().default(240),
      }))
      .mutation(async ({ input }) => {
        try {
          // 第一步：分析内容
          const analysisPrompt = `你现在是一名资深的短视频爆款拆解官。请阅读以下小说章节内容，提取出最适合做短视频解说的核心冲突和爽点。

要求：
1. 找出章节中的'黄金3秒'钩子（Hook）。
2. 梳理出2-3个情绪爆发点（如打脸、反转、震惊）。
3. 总结主角的人设魅力点。

小说内容：
${input.content}`;

          const analysisResponse = await invokeLLM({
            messages: [
              { role: "system", content: "你是一个专业的短视频内容分析专家。" },
              { role: "user", content: analysisPrompt },
            ],
            response_format: {
              type: "json_schema",
              json_schema: {
                name: "novel_analysis",
                strict: true,
                schema: {
                  type: "object",
                  properties: {
                    hook: { type: "string" },
                    conflicts: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          chapter: { type: "string" },
                          event: { type: "string" },
                          emotion: { type: "string" },
                          visual: { type: "string" },
                        },
                        required: ["chapter", "event", "emotion", "visual"],
                        additionalProperties: false,
                      },
                    },
                    characterTraits: { type: "array", items: { type: "string" } },
                  },
                  required: ["hook", "conflicts", "characterTraits"],
                  additionalProperties: false,
                },
              },
            },
          });

          const analysisContent = analysisResponse.choices[0]?.message?.content;
          if (!analysisContent || typeof analysisContent !== 'string') {
            throw new Error('分析步骤失败');
          }
          const analysisResult = JSON.parse(analysisContent);

          // 第二步：生成脚本
          const scriptPrompt = `你现在是一名拥有千万粉丝的小说解说博主，擅长制作'重生/神豪/系统'类动漫解说视频。
请根据以下剧情，编写一段**${input.duration}秒（约${Math.floor(input.duration / 60)}-${Math.ceil(input.duration / 60)}分钟）**的、**剧情完整**的解说脚本。

脚本要求：
1. **第一人称叙事**：以主角'我'的视角展开，增加代入感。
2. **黄金3秒开头**：第一句话必须极其抓人，直接抛出反差或危机。
3. **节奏感**：句子要短，口语化，多用动词，避免长篇大论。
4. **完整的故事弧线**：冲突升级 → 高潮反转 → 悬念结尾。
5. **包含关键对话和细节描写**，让听众能跟上完整的故事。
6. **每个情节转折都要有情绪变化**。
7. **结尾留出强烈悬念**，引导用户点赞关注。

小说内容：
${input.content}`;

          const scriptResponse = await invokeLLM({
            messages: [
              { role: "system", content: "你是一个专业的短视频脚本创作专家。" },
              { role: "user", content: scriptPrompt },
            ],
            response_format: {
              type: "json_schema",
              json_schema: {
                name: "script_generation",
                strict: true,
                schema: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    script: { type: "string" },
                    segments: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          timeStart: { type: "integer" },
                          timeEnd: { type: "integer" },
                          text: { type: "string" },
                          emotion: { type: "string" },
                        },
                        required: ["timeStart", "timeEnd", "text", "emotion"],
                        additionalProperties: false,
                      },
                    },
                  },
                  required: ["title", "script", "segments"],
                  additionalProperties: false,
                },
              },
            },
          });

          const scriptContent = scriptResponse.choices[0]?.message?.content;
          if (!scriptContent || typeof scriptContent !== 'string') {
            throw new Error('脚本生成步骤失败');
          }
          const scriptResult = JSON.parse(scriptContent);

          // 第三步：生成AI绘画提示词
          const promptsPrompt = `请根据以下解说脚本，为关键场景生成对应的AI绘画提示词（Prompt）。

要求：
1. 风格统一为'高画质都市动漫风'（high-quality urban anime style）。
2. 突出人物的情绪表情（如：shocked, smirking, cold）。
3. 突出环境氛围（如：luxury restaurant, system interface, broken phone）。
4. 提示词必须使用英文。
5. 每个提示词应该是完整的、可直接用于AI绘画工具的描述。

脚本内容：
${scriptResult.script}`;

          const promptsResponse = await invokeLLM({
            messages: [
              { role: "system", content: "You are a professional AI art prompt engineer." },
              { role: "user", content: promptsPrompt },
            ],
            response_format: {
              type: "json_schema",
              json_schema: {
                name: "prompt_generation",
                strict: true,
                schema: {
                  type: "object",
                  properties: {
                    prompts: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          scene: { type: "string" },
                          prompt: { type: "string" },
                          style: { type: "string" },
                        },
                        required: ["scene", "prompt", "style"],
                        additionalProperties: false,
                      },
                    },
                  },
                  required: ["prompts"],
                  additionalProperties: false,
                },
              },
            },
          });

          const promptsContent = promptsResponse.choices[0]?.message?.content;
          if (!promptsContent || typeof promptsContent !== 'string') {
            throw new Error('AI绘画提示词生成步骤失败');
          }
          const promptsResult = JSON.parse(promptsContent);

          return {
            success: true,
            title: input.title || scriptResult.title,
            analysis: analysisResult,
            script: scriptResult,
            prompts: promptsResult,
          };
        } catch (error: any) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: `完整工作流执行失败: ${error.message}`,
          });
        }
      }),

    // 第四步：批量生成图片
    generateImages: authenticatedProcedure
      .input(z.object({
        prompts: z.array(z.object({
          scene: z.string(),
          prompt: z.string(),
          style: z.string(),
        })),
      }))
      .mutation(async ({ input }) => {
        try {
          console.log(`[API] 开始批量生成图片，共 ${input.prompts.length} 个场景`);
          
          const images = await batchGenerateImages(input.prompts as ScenePrompt[]);
          
          console.log(`[API] 图片生成完成，成功 ${images.length}/${input.prompts.length} 张`);
          
          return {
            success: true,
            images,
            total: input.prompts.length,
            generated: images.length,
          };
        } catch (error: any) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: `图片生成失败: ${error.message}`,
          });
        }
      }),

    // 完整工作流增强版：分析 + 脚本 + 提示词 + 图片
    generateAllWithImages: authenticatedProcedure
      .input(z.object({
        content: z.string().min(100, "章节内容太短，至少需要100个字符"),
        title: z.string().optional(),
        duration: z.number().min(180).max(300).optional().default(240),
        generateImages: z.boolean().optional().default(true),
      }))
      .mutation(async ({ input }) => {
        try {
          // 第一步：分析内容
          const analysisPrompt = `你现在是一名资深的短视频爆款拆解官。请阅读以下小说章节内容，提取出最适合做短视频解说的核心冲突和爽点。

要求：
1. 找出章节中的'黄金3秒'钩子（Hook）。
2. 梳理出2-3个情绪爆发点（如打脸、反转、震惊）。
3. 总结主角的人设魅力点。

小说内容：
${input.content}`;

          const analysisResponse = await invokeLLM({
            messages: [
              { role: "system", content: "你是一个专业的短视频内容分析专家。" },
              { role: "user", content: analysisPrompt },
            ],
          });

          const analysisContent = analysisResponse.choices[0]?.message?.content;
          if (!analysisContent || typeof analysisContent !== 'string') {
            throw new Error('内容分析步骤失败');
          }

          const analysisResult = { analysis: analysisContent };

          // 第二步：生成脚本
          const scriptPrompt = `你现在是一名拥有千万粉丝的小说解说博主，擅长制作'重生/神豪/系统'类动漫解说视频。请根据提供的剧情大纲，编写一段${input.duration}秒（${Math.floor(input.duration / 60)}分钟）的解说脚本。

**脚本要求：**
1. **第一人称叙事**：以主角'我'的视角展开，增加代入感。
2. **黄金3秒开头**：第一句话必须极其抓人，直接抛出反差或危机。
3. **节奏感**：句子要短，口语化，多用动词，避免长篇大论。
4. **完整故事弧线**：包含完整的起承转合，不要跳跃。
5. **丰富细节**：包含关键对话、人物表情、场景描写。
6. **结尾钩子**：在视频末尾留出强烈的悬念，引导用户点赞关注看下集。

请以JSON格式输出，包含以下字段：
- title: 视频标题（吸引人的标题）
- hook: 黄金3秒开头文案
- script: 完整的解说脚本（${input.duration}秒）
- ending: 结尾悬念文案

小说内容：
${input.content}`;

          const scriptResponse = await invokeLLM({
            messages: [
              { role: "system", content: "你是一个专业的短视频脚本创作专家。" },
              { role: "user", content: scriptPrompt },
            ],
            response_format: {
              type: "json_schema",
              json_schema: {
                name: "script_generation",
                strict: true,
                schema: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    hook: { type: "string" },
                    script: { type: "string" },
                    ending: { type: "string" },
                  },
                  required: ["title", "hook", "script", "ending"],
                  additionalProperties: false,
                },
              },
            },
          });

          const scriptContent = scriptResponse.choices[0]?.message?.content;
          if (!scriptContent || typeof scriptContent !== 'string') {
            throw new Error('脚本生成步骤失败');
          }
          const scriptResult = JSON.parse(scriptContent);

          // 第三步：生成AI绘画提示词
          const promptsPrompt = `请根据以下解说脚本，为关键场景生成对应的AI绘画提示词（Prompt）。

要求：
1. 风格统一为'高画质都市动漫风'（high-quality urban anime style）。
2. 突出人物的情绪表情（如：shocked, smirking, cold）。
3. 突出环境氛围（如：luxury restaurant, system interface, broken phone）。
4. 提示词必须使用英文。
5. 每个提示词应该是完整的、可直接用于AI绘画工具的描述。

脚本内容：
${scriptResult.script}`;

          const promptsResponse = await invokeLLM({
            messages: [
              { role: "system", content: "You are a professional AI art prompt engineer." },
              { role: "user", content: promptsPrompt },
            ],
            response_format: {
              type: "json_schema",
              json_schema: {
                name: "prompt_generation",
                strict: true,
                schema: {
                  type: "object",
                  properties: {
                    prompts: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          scene: { type: "string" },
                          prompt: { type: "string" },
                          style: { type: "string" },
                        },
                        required: ["scene", "prompt", "style"],
                        additionalProperties: false,
                      },
                    },
                  },
                  required: ["prompts"],
                  additionalProperties: false,
                },
              },
            },
          });

          const promptsContent = promptsResponse.choices[0]?.message?.content;
          if (!promptsContent || typeof promptsContent !== 'string') {
            throw new Error('AI绘画提示词生成步骤失败');
          }
          const promptsResult = JSON.parse(promptsContent);

          // 第四步：生成图片（如果需要）
          let images: Array<{ scene: string; url: string; prompt: string }> = [];
          if (input.generateImages && promptsResult.prompts && promptsResult.prompts.length > 0) {
            console.log(`[API] 开始生成图片，共 ${promptsResult.prompts.length} 个场景`);
            images = await batchGenerateImages(promptsResult.prompts as ScenePrompt[]);
            console.log(`[API] 图片生成完成，成功 ${images.length}/${promptsResult.prompts.length} 张`);
          }

          return {
            success: true,
            title: input.title || scriptResult.title,
            analysis: analysisResult,
            script: scriptResult,
            prompts: promptsResult,
            images: images.length > 0 ? images : undefined,
          };
        } catch (error: any) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: `完整工作流执行失败: ${error.message}`,
          });
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
