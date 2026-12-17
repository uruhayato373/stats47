import fs from "fs";
import path from "path";

import { blogR2Key } from "../r2-key";
import { readArticleBySlugFromR2 as findArticleBySlug } from "../repositories/blog-snapshot-reader";
import { type Article } from "../types";

const LOCAL_CONTENT_DIR = path.resolve(process.cwd(), "../../.local/r2/app/blog");

function resolveR2Key(slug: string, format: string): string {
  const filename = format === "mdx" ? "article.mdx" : "article.md";
  return blogR2Key(slug, filename);
}

type R2StringFetcher = (key: string) => Promise<string | null>;

// dynamic import はこの default fetcher 内に温存する (Workers bundle 挙動を変えない)。
// テストは constructor に stub を注入して R2 経路を決定的にする。
async function defaultFetchR2String(key: string): Promise<string | null> {
  const { fetchFromR2AsString } = await import("@stats47/r2-storage/server");
  return fetchFromR2AsString(key);
}

export class ArticleService {
  constructor(private readonly fetchR2String: R2StringFetcher = defaultFetchR2String) {}

  protected get isDev(): boolean {
    return process.env.NODE_ENV === "development";
  }

  /**
   * slug で記事を取得する。索引に無い (未知・非公開) slug だけが null。
   *
   * 索引にある記事の本文が読めないときは投げる。空の本文や「見つかりません」を返すと、その描画が
   * キャッシュに保存されて次の再生成まで残る (PUBLIC-READ-FAILURE-01)。
   */
  async getArticle(slug: string): Promise<Article | null> {
    // 1. Get metadata from DB
    const article = await findArticleBySlug(slug);
    if (!article) return null;

    // 2. Fetch content: ローカルファイルがあれば優先、なければ R2 フォールバック
    const format = article.format || "md";
    const local = this.isDev ? this.readFromLocal(slug, format) : "";
    const content = local || await this.readFromR2(slug, format);

    return {
      ...article,
      content,
    };
  }

  /** YAML フロントマター（--- ... ---）をコンテンツから除去する */
  private stripFrontmatter(content: string): string {
    return content.replace(/^---[\s\S]*?---\r?\n?/, "");
  }

  private readFromLocal(slug: string, format: string): string {
    try {
      const filename = format === "mdx" ? "article.mdx" : "article.md";
      const contentPath = path.join(LOCAL_CONTENT_DIR, slug, filename);

      if (fs.existsSync(contentPath)) {
        const raw = fs.readFileSync(contentPath, "utf-8");
        return this.stripFrontmatter(raw);
      }
      return "";
    } catch {
      return "";
    }
  }

  private async readFromR2(slug: string, format: string): Promise<string> {
    const key = resolveR2Key(slug, format);
    const content = await this.fetchR2String(key);
    if (!content) {
      throw new Error(`公開中の記事の本文が R2 にありません: ${key}`);
    }
    return this.stripFrontmatter(content);
  }
}

export const articleService = new ArticleService();
