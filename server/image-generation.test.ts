import { describe, it, expect, beforeAll } from "vitest";
import { generateImage } from "./_core/imageGeneration";

describe("Image Generation Integration", () => {
  it("should generate an image from a simple prompt", async () => {
    const result = await generateImage({
      prompt: "A serene anime-style landscape with mountains and cherry blossoms",
    });

    expect(result).toBeDefined();
    expect(result.url).toBeDefined();
    expect(typeof result.url).toBe("string");
    expect(result.url).toMatch(/^https?:\/\//);
  }, 30000);

  it("should generate an urban anime style image", async () => {
    const result = await generateImage({
      prompt: "Urban anime style: A young student in a modern city library, surrounded by glowing books, dramatic lighting, detailed character design",
    });

    expect(result).toBeDefined();
    expect(result.url).toBeDefined();
    expect(typeof result.url).toBe("string");
  }, 30000);

  it("should handle complex scene descriptions", async () => {
    const prompt = `都市动漫风格：清晨的校园操场，一个大学生正在晨跑，阳光透过树叶洒下斑驳的光影，
    人物特写：年轻男性，运动装，充满活力的表情，背景虚化突出人物，16:9构图，高质量细节`;

    const result = await generateImage({ prompt });

    expect(result).toBeDefined();
    expect(result.url).toBeDefined();
    expect(result.url).toMatch(/^https?:\/\//);
  }, 30000);

  it("should generate multiple images in sequence", async () => {
    const prompts = [
      "Anime style: A mysterious ancient book glowing with golden light",
      "Anime style: A college student with surprised expression in a library",
      "Anime style: A person running in the morning with sunrise background",
    ];

    const results = [];
    for (const prompt of prompts) {
      const result = await generateImage({ prompt });
      results.push(result);
      expect(result.url).toBeDefined();
    }

    expect(results).toHaveLength(3);
    results.forEach((result) => {
      expect(result.url).toMatch(/^https?:\/\//);
    });
  }, 90000);
});
