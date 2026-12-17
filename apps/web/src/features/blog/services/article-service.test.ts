// @vitest-environment node
import fs from "fs";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { ArticleService } from "./article-service";

const { mockExistsSync, mockFindArticle, mockReadFileSync } = vi.hoisted(() => ({
  mockExistsSync: vi.fn(),
  mockFindArticle: vi.fn(),
  mockReadFileSync: vi.fn(),
}));

// Mock dependencies
vi.mock("fs", () => ({
  default: {
    existsSync: mockExistsSync,
    readFileSync: mockReadFileSync,
  },
  existsSync: mockExistsSync,
  readFileSync: mockReadFileSync,
}));
vi.mock("path", async () => {
  const actual = await vi.importActual("path");
  return {
    ...actual,
    resolve: vi.fn((...args) => args.join("/")),
    join: vi.fn((...args) => args.join("/")),
  };
});

// Mock repository functions
vi.mock("../repositories/blog-snapshot-reader", () => ({
  readArticleBySlugFromR2: mockFindArticle,
}));

class TestArticleService extends ArticleService {
  constructor() {
    // R2 fetcher に stub を注入し、dynamic import (@stats47/r2-storage/server) を
    // 一切実行しない決定的テストにする (coverage 環境の flaky 根治)
    super(async () => null);
  }

  protected get isDev(): boolean {
    return true;
  }
}

describe("ArticleService", () => {
  let service: TestArticleService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new TestArticleService();
  });

  describe("getArticle", () => {
    it("should return null if repository returns null", async () => {
      mockFindArticle.mockResolvedValue(null);
      const result = await service.getArticle("slug");
      expect(result).toBeNull();
    });

    it("should return article with content if found", async () => {
      const mockArticle = {
        slug: "slug",
        format: "md",
        frontmatter: {},
      };
      mockFindArticle.mockResolvedValue(mockArticle);

      mockExistsSync.mockReturnValue(true);
      mockReadFileSync.mockReturnValue("# Content");

      const result = await service.getArticle("slug");
      expect(result).not.toBeNull();
      expect(result?.content).toBe("# Content");

      expect(fs.existsSync).toHaveBeenCalledWith(
        expect.stringMatching(/slug[\\/]article\.md$/)
      );
      expect(fs.readFileSync).toHaveBeenCalledWith(
        expect.stringMatching(/slug[\\/]article\.md$/),
        "utf-8"
      );
    });

    // 空の本文を返すと、その描画がキャッシュに残る (PUBLIC-READ-FAILURE-01)
    it("索引にある記事の本文が R2 に無いときは、空の本文ではなく例外にする", async () => {
      mockFindArticle.mockResolvedValue({ slug: "slug", format: "md", frontmatter: {} });
      mockExistsSync.mockReturnValue(false);

      await expect(service.getArticle("slug")).rejects.toThrow("app/blog/slug/article.md");
    });

    it("本文の取得の失敗をそのまま投げる", async () => {
      mockFindArticle.mockResolvedValue({ slug: "slug", format: "md", frontmatter: {} });
      const failing = new ArticleService(async () => {
        throw new Error("R2 timeout");
      });

      await expect(failing.getArticle("slug")).rejects.toThrow("R2 timeout");
    });

    it("索引の取得の失敗を、未知の slug (null) と区別して投げる", async () => {
      mockFindArticle.mockRejectedValue(new Error("index unavailable"));

      await expect(service.getArticle("slug")).rejects.toThrow("index unavailable");
    });

    it("R2 の本文からフロントマターを除いて返す", async () => {
      mockFindArticle.mockResolvedValue({ slug: "slug", format: "md", frontmatter: {} });
      const ok = new ArticleService(async () => "---\ntitle: a\n---\n# 本文");

      expect((await ok.getArticle("slug"))?.content).toBe("# 本文");
    });
  });
});
