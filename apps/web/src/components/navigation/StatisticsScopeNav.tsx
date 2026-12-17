import { type ReactNode } from 'react';

import { buttonVariants, cn } from '@stats47/components';

import Link from '@/components/atoms/SiteLink';

import { navSurfaceProps, type NavSurface } from '@/lib/analytics/events';


export type StatisticsScope = 'prefectures' | 'municipalities' | 'japan';

/** 主語ごとのリンク先の上書き。同じ主題のページがある主語だけを渡す (無ければ各主語の一覧へ)。 */
export type StatisticsScopeHrefs = Partial<Record<StatisticsScope, string>>;

export interface LinkRowNavItem {
  key: string;
  label: string;
  href: string;
  /** 現在のページ。aria-current="page" を付け、outline のボタンで示す */
  current?: boolean;
  /** クリックの計測に残すラベル (data-nav-label)。省略時は計測の既定 */
  navLabel?: string;
  /** この項目だけに足す見た目 (押せる側を目立たせるなど) */
  className?: string;
  /** ラベルの後ろの印 (別のページへ移ることを示す矢印など) */
  icon?: ReactNode;
}

/**
 * ページを移る・ページ内へ飛ぶリンクの列 (統計の地域単位・県の目次・テーマの章)。
 * タブ (TabsList) の見た目にせず、テンプレートの Button (ghost・sm) を並べる。現在地だけ outline。
 * 狭い幅でも 1 行に保ち、はみ出す分は横スクロールにする。右端のフェードで続きがあることを示し、
 * 列の末尾に同じ幅の余白 (pr-8) を置いて、最後まで送ると最後の項目がフェードの外に出るようにする。
 * 項目の多い目次 (県の節) は `wrap` で折り返し、送らなくても全項目が表示領域に入るようにする
 * (幅 375px の 1 行では 18 件のうち 3 件しか入らなかった。AREA-TOC-MOBILE-01)。
 * リンクの高さは Button sm の 28px。スマホの幅 (sm 未満) と指で押す端末 (pointer: coarse) は最小の高さを 44px にして、タップ領域の目安を満たす
 * (リンクの行 LINK_ROW_SIZE_CLASS と同じ決まり。折り返す目次は行間が 4px なので、高さを足さないと上下の行を押し間違える)。
 * JS を持たない。
 */
export const LINK_ROW_SCROLL_CLASS = 'overflow-x-auto [scrollbar-width:none]';
export const LINK_ROW_LIST_CLASS = 'flex w-max items-center gap-1 pr-8';
const LINK_ROW_FADE_CLASS =
  'pointer-events-none absolute inset-y-0 right-0 w-8 bg-linear-to-l from-background';
const LINK_ROW_WRAP_CLASS = 'flex w-full min-w-0 flex-wrap items-center gap-1';

export function linkRowItemClass(current = false) {
  return cn(
    buttonVariants({ variant: current ? 'outline' : 'ghost', size: 'sm' }),
    // 幅 640px 以上のタッチ端末 (タブレット) も指で押すので、pointer: coarse でも 44px にする (UI-FOLLOWUP-02)
    'shrink-0 max-sm:min-h-11 pointer-coarse:min-h-11',
    !current && 'text-muted-foreground'
  );
}

/** 横スクロールの容器 + 右端のフェード。中身 (リンク列) は呼び出し側が渡す */
export function LinkRowFrame({
  label,
  className,
  wrap = false,
  surface = 'scope_nav',
  children,
}: {
  /** nav の名前 (読み上げ用) */
  label: string;
  className?: string;
  /** 1 行に保たず折り返す (横スクロールとフェードを持たない)。項目の多い目次に使う */
  wrap?: boolean;
  /** クリックの計測の面 (既定 scope_nav) */
  surface?: NavSurface;
  children: ReactNode;
}) {
  if (wrap) {
    return (
      <nav aria-label={label} className={cn(LINK_ROW_WRAP_CLASS, className)} {...navSurfaceProps(surface)}>
        {children}
      </nav>
    );
  }
  return (
    <nav aria-label={label} className={cn('relative w-full min-w-0', className)} {...navSurfaceProps(surface)}>
      <div className={LINK_ROW_SCROLL_CLASS}>
        <div className={LINK_ROW_LIST_CLASS}>{children}</div>
      </div>
      <span aria-hidden className={LINK_ROW_FADE_CLASS} />
    </nav>
  );
}

export function LinkRowNav({
  label,
  items,
  className,
  wrap,
  surface,
}: {
  /** nav の名前 (読み上げ用) */
  label: string;
  items: readonly LinkRowNavItem[];
  className?: string;
  /** 1 行に保たず折り返す (LinkRowFrame の wrap) */
  wrap?: boolean;
  /** クリックの計測の面 (LinkRowFrame の surface) */
  surface?: NavSurface;
}) {
  if (items.length === 0) return null;
  return (
    <LinkRowFrame label={label} className={className} wrap={wrap} surface={surface}>
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          aria-current={item.current ? 'page' : undefined}
          data-slot="button"
          data-nav-label={item.navLabel}
          className={cn(linkRowItemClass(item.current), item.className)}
        >
          {item.label}
          {item.icon}
        </Link>
      ))}
    </LinkRowFrame>
  );
}

interface StatisticsScopeNavProps {
  current: StatisticsScope;
  /** 横タブ（本文上部）または縦リスト（左レール）。リンク定義は共通。 */
  variant?: 'horizontal' | 'rail';
  className?: string;
  /** 同じ主題のページへのリンク先 (`scopeHrefsFor*Theme` の結果をサーバーで渡す)。 */
  hrefs?: StatisticsScopeHrefs;
  /**
   * 出す主語 (既定は 3 つ全部)。ランキングのページは同じ指標のページがある都道府県と市区町村だけを出す
   * (「日本」は同じ指標のランキングが無く、別の種類のページへ飛ぶので出さない。2026-11-26 オーナー判断)
   */
  scopes?: readonly StatisticsScope[];
  /** クリックの計測の面 (横タブだけ。既定 scope_nav) */
  surface?: NavSurface;
  /** 主語ごとのクリックの計測ラベル (横タブだけ) */
  navLabels?: Partial<Record<StatisticsScope, string>>;
  /** 現在地でない項目 (押せる側) に足す見た目 (横タブだけ) */
  linkClassName?: string;
  /** 現在地でない項目の後ろに置く印 (横タブだけ) */
  linkIcon?: ReactNode;
  /** 現在地の項目に足す見た目 (横タブだけ) */
  currentClassName?: string;
}

const ITEMS = [
  { key: 'prefectures', label: '47都道府県', href: '/themes' },
  { key: 'municipalities', label: '市区町村', href: '/municipalities' },
  { key: 'japan', label: '日本', href: '/japan' },
] as const;

/**
 * 統計の主語（47都道府県 / 市区町村 / 日本）を切り替える共通ナビ。
 *
 * テーマ名やカテゴリ名とは別軸なので、各スコープのハブと詳細ページで同じ位置・同じ語彙を使う。
 * 未公開の「世界」はページができるまで項目を出さない (2026-09-25 UI 全面点検)。
 */
export function StatisticsScopeNav({
  current,
  variant = 'horizontal',
  className,
  hrefs,
  scopes,
  surface,
  navLabels,
  linkClassName,
  linkIcon,
  currentClassName,
}: StatisticsScopeNavProps) {
  const items = ITEMS.filter((item) => !scopes || scopes.includes(item.key)).map((item) => ({
    key: item.key,
    label: item.label,
    // 現在地の項目も hrefs で上書きできる (/ranking の「47都道府県」は /themes ではなく /ranking 自身)
    href: hrefs?.[item.key] || item.href,
    current: item.key === current,
    navLabel: navLabels?.[item.key],
    className: item.key === current ? currentClassName : linkClassName,
    icon: item.key === current ? undefined : linkIcon,
  }));

  if (variant === 'horizontal') {
    return <LinkRowNav label="統計の地域単位" items={items} className={cn('mb-4', className)} surface={surface} />;
  }

  return (
    <nav aria-label="統計の地域単位" className={className} {...navSurfaceProps('scope_nav')}>
      <p className="text-xs font-medium text-muted-foreground">比較単位</p>
      <div className="mt-1 border-y border-border">
        {items.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            aria-current={item.current ? 'page' : undefined}
            className={cn(
              'flex min-h-10 items-center px-2 text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/50',
              item.current
                ? 'bg-accent font-semibold text-primary'
                : 'text-foreground hover:bg-accent/50 hover:text-primary'
            )}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
