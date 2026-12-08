import "server-only";

import { datasetDir, datasetPath } from "../../../../config/datasets.mjs";
import { readClassifyInputs, readDraftSlugs } from "@stats47/ops/content-types/content-types-io.mjs";
import { classifyBlog, type ContentTypeDef } from "../content-coverage";
import { pendingCount, type BlogArticle } from "../blog-board";
import { readTopicQueue } from "./dashboard";
import { projectRoot } from "./project-root";
import { cached, readJson, TTL, wrap, type Wrapped } from "./state-io";

export type BlogBoard = {
  articles: BlogArticle[];
  types: ContentTypeDef[];
  /** slug → 型の id (規則で決まらないものは入らない) */
  typeBySlug: Map<string, string>;
  /** 送り箱 (contents/blog) の公開待ち原稿。型は規則で判定する */
  drafts: Array<{ slug: string; type: string | null }>;
  /** 月の目標本数の元 (typeMix.perMonth) */
  perMonth: Record<string, number | string>;
  queue: { pending: number | null; top: Array<{ label: string; archetype: string; lane: string }> };
};

/** ブログ管理画面の入力を台帳から読む。型は classifyBlog で記事ごとに判定する */
export function blogBoard(): Wrapped<BlogBoard> {
  return wrap(() =>
    cached("blog-board", TTL.daily, () => {
      const root = projectRoot();
      const { articles } = readJson<{ articles: BlogArticle[] }>(datasetPath("blog.articles"));
      const { ledger, answerPages } = readClassifyInputs(root);
      const assigned = new Map<string, string>(ledger.assignments.map((a: { id: string; type: string }) => [a.id, a.type]));
      const typeOf = (slug: string) => {
        const id = `blog:${slug}`;
        return classifyBlog(slug, id, answerPages.has(id), ledger.rules, assigned).type;
      };
      const typeBySlug = new Map<string, string>();
      for (const a of articles) {
        const type = typeOf(a.slug);
        if (type) typeBySlug.set(a.slug, type);
      }
      const strategy = readJson<{ typeMix: { perMonth: Record<string, number | string> } }>(`${datasetDir("blog.operations")}/seo-strategy.json`);
      const queue = readTopicQueue(root);
      if ("error" in queue) throw new Error(`待ち行列: ${queue.error}`);
      return {
        articles,
        types: ledger.types,
        typeBySlug,
        drafts: (readDraftSlugs(root) as string[]).map((slug) => ({ slug, type: typeOf(slug) })),
        perMonth: strategy.typeMix.perMonth,
        queue: {
          pending: pendingCount(queue.summary),
          top: queue.topPending.map((e) => ({ label: String(e.label), archetype: String(e.archetype), lane: String(e.lane) })),
        },
      };
    }),
  );
}
