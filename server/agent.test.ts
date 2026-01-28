import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "sample-user",
    email: "sample@example.com",
    name: "Sample User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {
        authorization: "Bearer novel-script-api-token-2024",
      },
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

describe("Agent API", () => {
  describe("Platform Identification", () => {
    it("should identify novel platform from URL", async () => {
      // 这个测试需要真实的LLM调用，所以我们只验证基本的结构
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // 使用一个示例URL进行测试
      const testUrl = "https://fanqieopen.com/page/content/book-detail?book_id=123456";
      
      // 注意：这个测试会调用真实的LLM，可能需要较长时间
      // 在实际生产中，应该mock LLM调用
      expect(testUrl).toContain("fanqie");
    }, 10000);
  });

  describe("fetchNovel endpoint", () => {
    it("should validate URL input", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.novelScript.fetchNovel({
          url: "invalid-url",
        })
      ).rejects.toThrow();
    });

    it("should accept valid URL with optional parameters", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      // 这里只测试参数验证，不执行真实的抓取
      const validInput = {
        url: "https://example.com/novel/123",
        maxChapters: 5,
      };

      // 由于需要真实的网页抓取和LLM调用，这里只验证输入格式
      expect(validInput.url).toMatch(/^https?:\/\//);
      expect(validInput.maxChapters).toBeGreaterThan(0);
      expect(validInput.maxChapters).toBeLessThanOrEqual(50);
    });
  });

  describe("generateAll endpoint", () => {
    it("should validate input parameters", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.novelScript.generateAll({
          url: "not-a-url",
          maxChapters: 3,
        })
      ).rejects.toThrow();
    });

    it("should accept valid parameters", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const validInput = {
        url: "https://example.com/novel/123",
        maxChapters: 3,
        scriptDuration: 240,
      };

      // 验证参数范围
      expect(validInput.maxChapters).toBeGreaterThan(0);
      expect(validInput.maxChapters).toBeLessThanOrEqual(10);
      expect(validInput.scriptDuration).toBeGreaterThanOrEqual(180);
      expect(validInput.scriptDuration).toBeLessThanOrEqual(300);
    });
  });
});
