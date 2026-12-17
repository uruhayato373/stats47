'use client';

import { type ReactNode, useId } from 'react';

import { cn } from '../lib/cn';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../atoms/ui/card';

export interface ChartPanelProps {
  /** 固定キーがあるグラフでは、SSRとクライアントで同じ見出しIDを使う。 */
  id?: string;
  title?: ReactNode;
  /**
   * 題名を画面に出さず、読み上げの名前 (領域の名前) にだけ使う。見出しの帯と線も描かない。
   * 章の見出しと凡例が何のチャートかを示し、帯の題名が同じことの繰り返しになる所だけで使う (2026-10-29)
   */
  hideTitle?: boolean;
  children: ReactNode;
  icon?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  footer?: ReactNode;
  className?: string;
  contentClassName?: string;
  /** 見出しの階層。ページの題 (h1) のすぐ下に置くパネルは 2 にして、h1 から h3 へ飛ばさない。見た目は変わらない */
  headingLevel?: 2 | 3;
}

/**
 * タイトル付きチャート/地図の枠 (部品の種類「パネル」)。テンプレートの Card 構成
 * (CardHeader / CardTitle / CardDescription / CardAction / CardContent) で描く。
 * 見出しは h3 (headingLevel で h2) として CardTitle の中に置き、領域は見出し・説明で命名する。
 *
 * 寸法は Card 部品が見本 (docs/01_技術設計/04_デザインシステム.md「見本の実測値と部品の仕様」) の値で持つ:
 * 見出し行は上 16px (Card の py-4)、題は 16px / 22px・500、本文は 14px で見出しから 16px。題名と本文を線で分けない (2026-11-01)。
 * SurfaceCard (RailCard・SectionCard) も同じ寸法。ページの側から見出し・余白・補足の位置を変える口は持たない
 * (`design-system:check` の panel-* 規則)。
 *
 * 補足 (出典・注記・関連リンク) は下端の帯 (CardFooter) にせず、本文の後の 1 行としてパネルの中に置く。
 */
const TITLE_CLASS_NAME = 'flex min-w-0 items-center gap-2';
const META_CLASS_NAME = 'flex flex-col px-4 text-xs text-muted-foreground';
const HEADER_WRAP_CLASS_NAME = 'flex flex-wrap items-center justify-between';

export function ChartPanel({
  id,
  title,
  hideTitle = false,
  children,
  icon,
  description,
  action,
  footer,
  className,
  contentClassName,
  headingLevel = 3,
}: ChartPanelProps) {
  const Heading = `h${headingLevel}` as const;
  const hasHeader = (title && !hideTitle) || description || action || icon;
  const generatedId = useId();
  const titleId = title ? `${id ?? generatedId}-title` : undefined;
  const descriptionId = description
    ? `${id ?? generatedId}-description`
    : undefined;

  return (
    <Card
      id={id}
      role={titleId ? 'region' : undefined}
      className={cn('w-full', className)}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      {hasHeader && (
        // 題名と図を線で分けない (2026-11-01 オーナー決定「タイトルとチャートを分離するのはやめる」。旧: 見出しの下に 1px の線)
        // 操作 (年の選択など) があり説明が無いときは折り返す横並びにする。題名と操作が 1 行に収まらない幅 (スマホ) では
        // 操作を次の行へ回し、題名を語の途中 (「都道府県別ランキン/グ」) で折らない (UI-FIX-RANKING-20261011)
        <CardHeader className={cn(action && !description && HEADER_WRAP_CLASS_NAME)}>
          {(icon || (title && !hideTitle)) && (
            <CardTitle className={TITLE_CLASS_NAME}>
              {icon && (
                <span
                  aria-hidden="true"
                  className="flex shrink-0 text-muted-foreground [&_svg]:size-4"
                >
                  {icon}
                </span>
              )}
              {title && !hideTitle && (
                <Heading id={titleId} className="min-w-0 font-medium text-foreground">
                  {title}
                </Heading>
              )}
            </CardTitle>
          )}
          {description && (
            <CardDescription id={descriptionId}>{description}</CardDescription>
          )}
          {action && (
            // 説明が無いときは見出しの 1 行だけにまたがらせ、見出しと縦の中央をそろえる
            // (CardAction 既定の row-span-2 だと空の 2 行目と gap の分だけ下にずれる)
            <CardAction className={cn('self-center', !description && 'row-span-1 ml-auto')}>
              {action}
            </CardAction>
          )}
        </CardHeader>
      )}
      {title && hideTitle && (
        <Heading id={titleId} className="sr-only">
          {title}
        </Heading>
      )}
      <CardContent className={contentClassName}>{children}</CardContent>
      {footer && (
        <div data-slot="panel-meta" className={META_CLASS_NAME}>
          {footer}
        </div>
      )}
    </Card>
  );
}
