import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedContext = TrpcContext & {
  req: TrpcContext["req"] & {
    headers: {
      authorization: string;
    };
  };
};

function createAuthContext(token: string): AuthenticatedContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {
        authorization: `Bearer ${token}`,
      },
    } as AuthenticatedContext["req"],
    res: {} as TrpcContext["res"],
  };
}

function createUnauthContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("novelScript API", () => {
  const validToken = process.env.API_TOKEN || "novel-script-api-token-2024";
  const invalidToken = "invalid-token";

  describe("Authentication", () => {
    it("should reject requests without authorization header", async () => {
      const ctx = createUnauthContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.novelScript.analyze({ content: "test content" })
      ).rejects.toThrow("Missing or invalid authorization header");
    });

    it("should reject requests with invalid token", async () => {
      const ctx = createAuthContext(invalidToken);
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.novelScript.analyze({ content: "test content" })
      ).rejects.toThrow("Invalid API token");
    });

    it("should accept requests with valid token", { timeout: 30000 }, async () => {
      const ctx = createAuthContext(validToken);
      const caller = appRouter.createCaller(ctx);

      // This test will call the actual LLM API
      // In a real test environment, you might want to mock the LLM call
      const result = await caller.novelScript.analyze({
        content: "周东重生回到大学时代，获得了俗人系统。在课堂上，他的同学张强来找麻烦。",
      });

      expect(result.success).toBe(true);
      expect(result.data).toHaveProperty("hook");
      expect(result.data).toHaveProperty("conflicts");
      expect(result.data).toHaveProperty("characterTraits");
    });
  });

  describe("analyze endpoint", () => {
    it("should return structured analysis", { timeout: 30000 }, async () => {
      const ctx = createAuthContext(validToken);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.novelScript.analyze({
        content: "周东重生回到大学时代，获得了俗人系统。他决定不再压抑自己的本性。",
      });

      expect(result.success).toBe(true);
      expect(result.data.hook).toBeTruthy();
      expect(Array.isArray(result.data.conflicts)).toBe(true);
      expect(Array.isArray(result.data.characterTraits)).toBe(true);
    });

    it("should reject empty content", async () => {
      const ctx = createAuthContext(validToken);
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.novelScript.analyze({ content: "" })
      ).rejects.toThrow();
    });
  });

  describe("generateScript endpoint", () => {
    it("should generate complete script", { timeout: 30000 }, async () => {
      const ctx = createAuthContext(validToken);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.novelScript.generateScript({
        content: "周东重生回到大学时代，获得了俗人系统。他决定不再压抑自己的本性。",
        duration: 240,
      });

      expect(result.success).toBe(true);
      expect(result.data.title).toBeTruthy();
      expect(result.data.script).toBeTruthy();
      expect(Array.isArray(result.data.segments)).toBe(true);
    });

    it("should use default duration if not provided", { timeout: 30000 }, async () => {
      const ctx = createAuthContext(validToken);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.novelScript.generateScript({
        content: "周东重生回到大学时代。",
      });

      expect(result.success).toBe(true);
      expect(result.data).toHaveProperty("script");
    });
  });

  describe("generatePrompts endpoint", () => {
    it("should generate AI art prompts in English", { timeout: 30000 }, async () => {
      const ctx = createAuthContext(validToken);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.novelScript.generatePrompts({
        script: "各位，你们能想象吗？我就因为在课堂上多看了一眼班里的校花，结果我的班主任竟然当着全班同学的面，直接宣布要把我开除！",
      });

      expect(result.success).toBe(true);
      expect(Array.isArray(result.data.prompts)).toBe(true);
      
      if (result.data.prompts.length > 0) {
        const firstPrompt = result.data.prompts[0];
        expect(firstPrompt).toHaveProperty("scene");
        expect(firstPrompt).toHaveProperty("prompt");
        expect(firstPrompt).toHaveProperty("style");
        // Verify prompt is in English (contains English words)
        expect(firstPrompt.prompt).toMatch(/[a-zA-Z]/);
      }
    });
  });
});
