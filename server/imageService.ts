/**
 * 图片批量生成服务
 * 用于根据AI绘画提示词批量生成动漫风格背景图
 */
import { generateImage } from "./_core/imageGeneration";

export type ScenePrompt = {
  scene: string;
  prompt: string;
  style: string;
};

export type GeneratedImage = {
  scene: string;
  url: string;
  prompt: string;
};

/**
 * 批量生成图片
 * @param prompts AI绘画提示词列表
 * @returns 生成的图片URL列表
 */
export async function batchGenerateImages(
  prompts: ScenePrompt[]
): Promise<GeneratedImage[]> {
  const results: GeneratedImage[] = [];

  for (const promptData of prompts) {
    try {
      // 构建完整的提示词，确保动漫风格
      const fullPrompt = `${promptData.prompt}, ${promptData.style}, high quality, 16:9 aspect ratio, No characters, pure background, anime style`;

      console.log(`[ImageService] 正在生成图片: ${promptData.scene}`);
      console.log(`[ImageService] 提示词: ${fullPrompt}`);

      const { url } = await generateImage({
        prompt: fullPrompt,
      });

      if (url) {
        results.push({
          scene: promptData.scene,
          url,
          prompt: promptData.prompt,
        });
        console.log(`[ImageService] ✅ 图片生成成功: ${url}`);
      }
    } catch (error: any) {
      console.error(`[ImageService] ❌ 图片生成失败 (${promptData.scene}):`, error.message);
      // 继续生成其他图片，不中断整个流程
    }
  }

  return results;
}

/**
 * 生成单张图片
 * @param prompt AI绘画提示词
 * @param scene 场景描述
 * @returns 生成的图片URL
 */
export async function generateSingleImage(
  prompt: string,
  scene: string
): Promise<string | null> {
  try {
    const fullPrompt = `${prompt}, anime background, urban modern style, high quality, 16:9, No characters, pure background`;

    console.log(`[ImageService] 正在生成单张图片: ${scene}`);

    const { url } = await generateImage({
      prompt: fullPrompt,
    });

    if (url) {
      console.log(`[ImageService] ✅ 单张图片生成成功: ${url}`);
      return url;
    }

    return null;
  } catch (error: any) {
    console.error(`[ImageService] ❌ 单张图片生成失败:`, error.message);
    return null;
  }
}
