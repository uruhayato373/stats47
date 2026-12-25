"use client";

import { Button } from "@stats47/components/atoms/ui/button";

import Link from "@/components/atoms/SiteLink";
import { PageShell } from "@/components/layout";

/**
 * 専用の error.tsx を持たない面 (テーマ・市区町村・検索・分野・調査・Geo) の受け皿。
 * これが無いと global-error がページ全体を差し替え、上のメニューと検索も消えていた。
 * URL の誤り (404) とは分け、一時的な失敗として読み直しと検索への道を出す。
 */
export default function PageError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <PageShell variant="reading">
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center" role="alert">
        <h1 className="text-lg font-bold text-foreground">データを読み込めませんでした</h1>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          ページはありますが、表示の途中で失敗しました。読み直しても続くときは、時間を置いて開いてください。
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Button onClick={reset}>読み直す</Button>
          <Link href="/search" className="text-sm text-primary hover:underline">
            ほかの統計を検索する
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
