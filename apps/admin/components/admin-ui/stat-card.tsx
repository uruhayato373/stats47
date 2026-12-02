import type { ReactNode } from "react";

import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from "lucide-react";
import { StatTile, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, badgeVariants, cn } from "@stats47/components";

/**
 * 数値タイル。公開サイトと同じ StatTile (@stats47/components) で描き、管理画面で使う tone と trend だけを足す。
 * 値の色は状態の意味があるときだけ tone で付ける (状態色は @stats47/ui-theme/theme.css の positive / warning / negative / info)。
 */
export type StatTone = "neutral" | "good" | "warn" | "bad" | "info";

const TONE: Record<StatTone, string | undefined> = {
  neutral: undefined,
  good: "text-positive",
  warn: "text-warning",
  bad: "text-negative",
  info: "text-info",
};

/**
 * 増減。数値の右に、矢印と増減の数値のチップ (白地の小さな枠) を出す。マウスを乗せる・フォーカスすると、
 * 比べた相手や目標などの詳細 (rows) を白地の枠で開く (2026-12-02 オーナー決定)。direction は「増えた / 減った / 横ばい」。
 * 色は既定で増=良・減=悪で、減るほど良い量 (エラー件数など) は tone で逆にする。
 */
export type StatTrend = {
  label: ReactNode;
  /** 詳細の枠に出す項目 (見出し: 値) の並び */
  rows?: Array<{ label: string; value: ReactNode }>;
  direction: "up" | "down" | "flat";
  tone?: "good" | "bad" | "neutral";
};

const TREND_ICON = { up: ArrowUpIcon, down: ArrowDownIcon, flat: MinusIcon } as const;

const TREND_TONE = { good: "text-positive", bad: "text-negative", neutral: "text-muted-foreground" } as const;

export function StatCard({
  label,
  value,
  sub,
  tone = "neutral",
  trend,
  icon,
}: {
  label: ReactNode;
  value: ReactNode;
  sub?: ReactNode;
  tone?: StatTone;
  trend?: StatTrend;
  /** lucide のアイコン要素 (例: <WalletIcon />)。右上の枠付きの箱に入る */
  icon?: ReactNode;
}) {
  const trendTone = trend ? (trend.tone ?? (trend.direction === "up" ? "good" : trend.direction === "down" ? "bad" : "neutral")) : null;
  return (
    <StatTile
      label={label}
      value={
        <>
          {TONE[tone] ? <span className={TONE[tone]}>{value}</span> : value}
          {trend && trendTone ? <TrendArrow trend={trend} tone={trendTone} /> : null}
        </>
      }
      icon={icon}
      meta={sub ?? undefined}
    />
  );
}

function TrendArrow({ trend, tone }: { trend: StatTrend; tone: keyof typeof TREND_TONE }) {
  const Icon = TREND_ICON[trend.direction];
  const chip = (
    <TooltipTrigger
      render={<button type="button" />}
      className={cn(
        badgeVariants({ variant: "outline" }),
        "ml-2 h-6 cursor-help gap-1 bg-background px-2 align-middle text-xs font-medium focus-visible:ring-2 focus-visible:ring-ring",
        TREND_TONE[tone],
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {trend.label}
    </TooltipTrigger>
  );
  if (!trend.rows?.length) return <Tooltip>{chip}</Tooltip>;
  return (
    // 既定の待ち時間 (約 0.6 秒) だと「出ない」と感じるので 0.1 秒にする
    <TooltipProvider delay={100}>
      <Tooltip>
        {chip}
        {/* 共有の Tooltip は黒地・1 行向けなので、白地・縦並びに上書きする (lyra は後から合成されるので ! を付ける) */}
        <TooltipContent
          side="bottom"
          align="start"
          className="!block min-w-56 max-w-sm !rounded-md border !bg-popover !p-3 !text-popover-foreground shadow-md [&>.cn-tooltip-arrow]:hidden"
        >
          <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-xs">
            {trend.rows.map((r) => (
              <div key={r.label} className="contents">
                <dt className="text-muted-foreground">{r.label}</dt>
                <dd className="m-0 text-left font-medium tabular-nums">{r.value}</dd>
              </div>
            ))}
          </dl>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
