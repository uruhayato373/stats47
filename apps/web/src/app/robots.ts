/**
 * robots.txt生成
 *
 * 検索エンジンのクローラー向けのrobots.txtファイルを生成します。
 * クロール可能なページと禁止するページを定義します。
 *
 * 主な設定:
 * - 全ボット: 管理画面、認証API、プロフィール編集、プレビューページを禁止
 * - Google-Extended (Google Gemini): 全ページを明示的に許可
 * - GPTBot (ChatGPT): 全ページを禁止（AI学習用のクロール禁止）
 * - CCBot (Common Crawl): 全ページを禁止
 * - MJ12bot / SemrushBot / DotBot / AhrefsBot / YandexBot: 検索流入の送客が無く Workers CPU 課金だけを生むため全ページを禁止
 * - サイトマップのURLを指定
 *
 * アーキテクチャ:
 * - Next.js 15 App Router のメタデータルート
 * - MetadataRoute.Robots を使用
 *
 * セキュリティ:
 * - 管理画面や認証APIへのアクセスを制限
 * - AI学習用のクロールを禁止（GPTBot、CCBot）
 * - Google Geminiは明示的に許可
 */

import { MetadataRoute } from "next";

import { SITE_ORIGIN } from "@/config/site";

/**
 * robots.txt生成関数
 *
 * @returns robots.txtオブジェクト
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL || SITE_ORIGIN;

  return {
    rules: [
      {
        userAgent: "*",
        // ranking の派生指標 toggle URL (?norm=per_population / per_area) を明示的に許可
        // 公開配布ファイルは X-Robots-Tag: noindex を読めるようにする。
        // /api/geo/analysis/ は Geo 地図の描画データ。Google の描画に地図を出すため取得を許可する。
        // /api/geo/history/ (インフラの変遷の地図) と /api/mf-topo/ (県境・市区町村境界) も同じ理由で許可する (2026-12-12)。
        allow: ["/", "/ranking/*?norm=*", "/api/ranking/*/download$", "/api/ranking/*/download?", "/api/geo/analysis/", "/api/geo/history/", "/api/mf-topo/"],
        disallow: [
          "/admin/*", // 管理画面
          "/api/*", // 内部 route handler（blog-data, ranking-data 等）。フロントから fetch するだけで Googlebot に露出させない
          "/profile/edit", // プロフィール編集
          // 公開 OGP は取得を許可。廃止画像は HTTP 404/410 を読ませる。
          // 市区町村ページ (/areas/*/cities/*) の Disallow は 2026-05-23 解除:
          // - Phase 1 で city profile (強み 5 件) が表示されるようになり、
          //   薄いプレースホルダーではなく価値ある content を持つようになった
          // - cities-revival-plan.md Phase 1 S1-S3 で段階的に full content 化していく
          // - 関連 PR: #335 (UI 統合) / #336 (S1 SSG 化)
        ],
      },
      {
        userAgent: "Google-Extended", // Google Gemini
        // /api/geo/analysis/ は Geo 地図の描画データ。Google の描画に地図を出すため取得を許可する。
        // /api/geo/history/ (インフラの変遷の地図) と /api/mf-topo/ (県境・市区町村境界) も同じ理由で許可する (2026-12-12)。
        allow: ["/", "/ranking/*?norm=*", "/api/ranking/*/download$", "/api/ranking/*/download?", "/api/geo/analysis/", "/api/geo/history/", "/api/mf-topo/"],
        disallow: [
          "/admin/*", // 管理画面は除外
          "/api/*", // 内部 route handler
          "/profile/edit", // プロフィール編集は除外
          // /areas/*/cities/* も Disallow 解除 (2026-05-23、city profile 表示開始)
        ],
      },
      {
        userAgent: "GPTBot", // ChatGPT
        disallow: ["/"], // AI学習用のクロール禁止
      },
      {
        userAgent: "CCBot", // Common Crawl
        disallow: ["/"],
      },
      {
        // 送客の無い SEO 解析・検索ボット (2026-11-13 実測: UA 別で Workers CPU 課金の約 12%)
        userAgent: ["MJ12bot", "SemrushBot", "DotBot", "AhrefsBot", "YandexBot"],
        disallow: ["/"],
      },
    ],
    sitemap: [
      `${baseUrl}/sitemap.xml`,
      // 過去の sitemap-index 欠落への防御として、city profile sitemap を直接列挙する。
      // index route も同じ shard を含むため、どちらの発見経路でも同一URL集合になる。
      `${baseUrl}/sitemap/8.xml`,
    ],
  };
}
