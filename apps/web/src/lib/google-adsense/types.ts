/**
 * Google AdSense関連の型定義
 */

/**
 * 広告フォーマット
 */
export type AdFormat =
  | "rectangle" // レクタングル（336x280 → 300x250 on mobile）
  | "banner" // バナー（728x90 → 320x50 on mobile）
  | "skyscraper" // スカイスクレイパー（160x600）
  | "infeed" // インフィード広告
  | "article" // 記事内広告
  | "multiplex"; // Multiplex（関連コンテンツ型グリッド、コンテンツ末尾向け）

/**
 * 広告スロットのプロパティ
 */
/** 広告の枠の台帳の箱 (モバイルで寸法が違う枠は mobileWidth / mobileHeight。境界は md = 768px) */
export interface AdSlotBoxProp {
  name: string;
  width: number | 'full';
  height: number;
  mobileWidth?: number | 'full';
  mobileHeight?: number;
  /** 幅いっぱいの箱の上限 (px)。本番で測った幅を超える広い本文では中央に置く */
  maxWidth?: number;
}

export interface AdSlotProps {
  /**
   * 広告フォーマット
   */
  format: AdFormat;

  /**
   * 広告スロットID（AdSenseで生成されたID）
   */
  slotId?: string;

  /**
   * カスタムクラス名
   */
  className?: string;

  /**
   * 広告のラベルを表示するか (2026-11-25 オーナー決定で既定は出さない)
   * @default false
   */
  showLabel?: boolean;

  /**
   * 遅延ロードを使用するか
   * @default true
   */
  lazyLoad?: boolean;

  /**
   * 遅延ロードの閾値（ピクセル）
   *
   * ビューポート手前この距離で広告リクエストを開始する。100px では表示前に離脱され
   * imp/PV が低かった (W26 実測 0.71) ため 600px に前倒し (ADSENSE-LAZYLOAD-01)。
   * ただしモバイルでは先読みしすぎて viewability が落ちた (W27 39.1%) ため、未指定時は
   * デバイス別デフォルト（desktop 600 / mobile 250）を使う (ADSENSE-LAZYLOAD-02)。
   * 数値を明示した場合はデバイスに依らずその値を使う。
   * @default undefined — device-aware: desktop 600px / mobile 250px
   */
  rootMargin?: number;

  /**
   * 広告の枠の台帳 (data/affiliate/ledger/placements.json) の箱。予約の高さと開発中の代わりの表示がこの寸法になる
   * (本番の実測に合わせた箱)。AdSenseAd では必須 (2026-10-30。渡さない枠が形式ごとの既定値 120px・300px で
   * 本番の実測 280px・466px より小さく確保していた)。
   */
  slotBox?: AdSlotBoxProp;

  /** インフィード広告の data-ad-layout-key (AdSense がユニットごとに発行する) */
  layoutKey?: string;

  /**
   * 固定サイズの広告コードの代わりに、この data-ad-format のレスポンシブの広告コードで出す (右レールの最適化案の 4 枠。2026-12-01)。
   * 幅は親 (右レールのセル 300px) に収め、スマホで画面いっぱいに広げない
   */
  responsiveFormat?: "rectangle" | "vertical";

  /**
   * data-full-width-responsive属性を強制的に設定するか
   */
  fullWidthResponsive?: boolean;
}

/**
 * 広告フォーマットごとのサイズ情報
 */
export const AD_SIZES: Record<
  AdFormat,
  {
    desktop: { width: number; height: number };
    mobile: { width: number; height: number };
    description: string;
  }
> = {
  rectangle: {
    desktop: { width: 336, height: 280 },
    mobile: { width: 300, height: 250 },
    description: "レスポンシブレクタングル",
  },
  banner: {
    desktop: { width: 728, height: 90 },
    mobile: { width: 320, height: 50 },
    description: "レスポンシブバナー",
  },
  skyscraper: {
    desktop: { width: 160, height: 600 },
    mobile: { width: 160, height: 600 },
    description: "スカイスクレイパー",
  },
  infeed: {
    desktop: { width: 0, height: 0 }, // フレキシブル
    mobile: { width: 0, height: 0 }, // フレキシブル
    description: "インフィード広告",
  },
  article: {
    desktop: { width: 0, height: 0 }, // フレキシブル
    mobile: { width: 0, height: 0 }, // フレキシブル
    description: "記事内広告",
  },
  multiplex: {
    desktop: { width: 0, height: 0 }, // フレキシブル（autorelaxed グリッド）
    mobile: { width: 0, height: 0 }, // フレキシブル
    description: "Multiplex（関連コンテンツ型グリッド）",
  },
};
