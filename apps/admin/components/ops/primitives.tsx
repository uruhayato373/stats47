import type { ReactNode } from "react";

import { StatusBadge } from "@/components/admin-ui";
import { Alert, AlertDescription } from "@stats47/components";

/**
 * 管理ページ共通の表示部品 (見出し・エラー表示・未計測・鮮度)。
 * 表・数値タイル・状態バッジ・区画は shadcn ベースの components/admin-ui と layout-primitives へ移した
 * (旧 Section / Stat / Badge / Table / Td / Tr はここに無い。契約: .claude/rules/ui-components.md)。
 * 色は console-* トークンのみ使う (Tailwind の *-400 系はライト地で読めない)。
 */

export function PageHeading({
  title,
  source,
  accessLabel = "読み取り専用",
  children,
}: {
  title: string;
  source: string;
  accessLabel?: string;
  children?: ReactNode;
}) {
  // データの置き場は読む人の判断に要らないので、見出しの下ではなくページの一番下に小さく出す (2026-12-02 オーナー指示)。
  // 親は flex の縦並び (layout の本文の枠・Stack) なので order-last で末尾へ回る
  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {children}
      </header>
      <p className="order-last text-xs text-muted-foreground">
        データ: <code className="break-all font-mono">{source}</code> ・ {accessLabel}
      </p>
    </>
  );
}

/** 読み取りに失敗したセクションは、無かったことにせず理由を出す */
export function ErrorNote({ error }: { error: string }) {
  return (
    <Alert variant="destructive">
      <AlertDescription>読み取り失敗: {error}</AlertDescription>
    </Alert>
  );
}

/** 「未計測」を「0」と見分けられるようにする */
export function Unmeasured() {
  return <span className="text-muted-foreground">—</span>;
}

/** 鮮度バッジ。古い数字を「現在値」と読ませないため */
const JST_DATE = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit" });

/** 時刻を日本時間の YYYY-MM-DD にする (sv-SE の書式は YYYY-MM-DD) */
function jstDate(iso: string): string {
  return JST_DATE.format(new Date(iso));
}

export function Freshness({ iso }: { iso: string | null }) {
  if (!iso) return <StatusBadge>鮮度不明</StatusBadge>;
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (Number.isNaN(days)) return <StatusBadge>{iso}</StatusBadge>;
  const tone = days <= 2 ? "good" : days <= 14 ? "neutral" : "warn";
  return (
    <StatusBadge tone={tone}>
      {/* ISO 文字列の先頭 10 文字は UTC の日付で、日本時間の朝は前日になる。日本時間の暦日で書く (UI-FOLLOWUP-02) */}
      {jstDate(iso)}
      {days > 2 ? ` (${days}日前)` : ""}
    </StatusBadge>
  );
}
