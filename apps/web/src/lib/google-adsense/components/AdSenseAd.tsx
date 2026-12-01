"use client";

/**
 * Google AdSense広告コンポーネント
 *
 * 本番環境ではAdSense広告を表示し、開発環境ではプレースホルダーを表示します。
 * 遅延ロード（Intersection Observer）に対応しており、パフォーマンスへの影響を最小化します。
 */

import { useEffect, useRef, useState } from "react";

import { SITE } from "@stats47/types";

import { logger } from "@/lib/logger";

import { ADSENSE_DISPLAY_ENABLED } from "../constants";
import { AdSlotProps } from "../types";

import {
  AD_CONTAINER_CLASS,
  SLOT_BOX_HEIGHT_CLASS,
  SLOT_BOX_MAX_WIDTH_CLASS,
  getAdReservedMinHeight,
  getResponsiveAdFormat,
  slotBoxStyle,
} from "./ad-frame";
import { AdSensePlaceholder } from "./AdSensePlaceholder";

import { MEDIA_QUERIES } from "@/constants/breakpoints";

/**
 * lazy-load 発火閾値のデバイス別デフォルト（ADSENSE-LAZYLOAD-02, 2026-07-12）
 *
 * ADSENSE-LAZYLOAD-01 (2026-07-03) で全デバイス一律 600px に前倒ししたが、モバイルでは
 * 「読み込んだが画面に来ない」imp を量産し、viewability が W26 57.3% → W27 39.1% に半減した
 * （`snapshots/2026-W27/devices.csv`、モバイル imp 337→724 に倍増したのに収益は ¥27→¥29）。
 * モバイルは 250px に戻し、viewable-CPM を回復させる。desktop は 600px を維持する。
 */
const DESKTOP_ROOT_MARGIN_PX = 600;
const MOBILE_ROOT_MARGIN_PX = 250;
const MOBILE_MEDIA_QUERY = MEDIA_QUERIES.mobile;

/**
 * AdSense広告コンポーネント
 */
export function AdSenseAd({
  format,
  slotId,
  className = "",
  showLabel = false,
  lazyLoad = true,
  rootMargin,
  slotBox,
  layoutKey,
  responsiveFormat,
}: AdSlotProps & { slotBox: NonNullable<AdSlotProps["slotBox"]> }) {
  const adRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(!lazyLoad);
  const [isAdBlocked, setIsAdBlocked] = useState(false);

  // パブリッシャー ID はサイト識別子の正本 (公開値)、表示の可否は環境変数で決める
  const clientId = SITE.adsenseClientId;
  const isEnabled =
    ADSENSE_DISPLAY_ENABLED &&
    process.env.NEXT_PUBLIC_GOOGLE_ADSENSE_ENABLED === "true";

  // 遅延ロードの実装
  useEffect(() => {
    if (!isEnabled || !clientId || !lazyLoad || !adRef.current) return;

    // rootMargin の明示指定が無ければデバイス別デフォルトを採用する。
    // モバイルの先読みしすぎ（読み込んだが画面に来ない = viewability 低下）を防ぐ。
    const isMobile =
      typeof window !== "undefined" &&
      window.matchMedia(MOBILE_MEDIA_QUERY).matches;
    const effectiveRootMargin =
      rootMargin ?? (isMobile ? MOBILE_ROOT_MARGIN_PX : DESKTOP_ROOT_MARGIN_PX);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: `${effectiveRootMargin}px`,
      }
    );

    observer.observe(adRef.current);

    return () => {
      observer.disconnect();
    };
  }, [isEnabled, clientId, lazyLoad, rootMargin]);

  // AdSense広告の読み込み
  useEffect(() => {
    if (!isEnabled || !clientId || !isVisible || !adRef.current) return;

    // 広告コンテナの幅をチェック
    const containerWidth = adRef.current.offsetWidth;

    if (containerWidth === 0) {
      // 幅が0の場合は少し待ってから再試行
      const retryTimer = setTimeout(() => {
        if (adRef.current && adRef.current.offsetWidth > 0) {
          try {
            (window.adsbygoogle = window.adsbygoogle || []).push({});
          } catch (error) {
            logger.warn({ error }, "AdSense ad blocked");
            setIsAdBlocked(true);
          }
        }
      }, 100);
      return () => clearTimeout(retryTimer);
    }

    try {
      if (typeof window !== "undefined") {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      }
    } catch (error) {
      logger.warn({ error }, "AdSense ad blocked");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- setting state in error handler callback
      setIsAdBlocked(true);
    }
  }, [isEnabled, clientId, isVisible, slotId]);

  // 全体停止中はプレースホルダーや予約高も含めて何も表示しない。
  if (!ADSENSE_DISPLAY_ENABLED) {
    return null;
  }

  // 全体表示を再開した状態で、環境変数が無効ならプレースホルダーを表示する。
  if (!isEnabled) {
    return <AdSensePlaceholder format={format} slotBox={slotBox} className={className} />;
  }

  // AdBlockで広告がブロックされた場合は何も表示しない
  if (isAdBlocked) {
    return null;
  }

  const isArticleFormat = format === "article";
  const isMultiplexFormat = format === "multiplex";
  // 予約高: 枠の台帳の箱を渡された枠はその高さ (本番の実測)、それ以外は ad-frame.ts の形式ごとの既定値。
  // どちらもプレースホルダーと共有する。
  const reservedMinHeight = slotBox?.height ?? getAdReservedMinHeight(format);

  // 台帳の箱がある枠は、モバイルとデスクトップの予約の高さを CSS 変数で切り替える (本番の実測)
  const boxStyle = slotBox ? slotBoxStyle(slotBox) : undefined;
  // 台帳の箱の幅が数値の枠は、その幅の固定の大きさで出す ("full" は幅いっぱい)
  const fixedWidth = typeof slotBox?.width === "number" ? slotBox.width : undefined;
  const reserveClass = slotBox ? SLOT_BOX_HEIGHT_CLASS : "";
  const reserveStyle = slotBox ? undefined : { minHeight: `${reservedMinHeight}px` };

  return (
    <div
      ref={adRef}
      className={`${AD_CONTAINER_CLASS} ${SLOT_BOX_MAX_WIDTH_CLASS} ${reserveClass} ${className}`}
      style={slotBox ? boxStyle : reservedMinHeight > 0 ? { minHeight: `${reservedMinHeight}px` } : undefined}
    >
      {showLabel && (
        <div className="text-xs text-muted-foreground text-center mb-1">
          広告
        </div>
      )}
      {isVisible ? (
        format === "infeed" && layoutKey ? (
          // インフィード広告 (2026-11-12): AdSense が出したコードの形 (fluid + data-ad-layout-key)。幅は一覧の行の幅に合わせる
          <ins
            className="adsbygoogle"
            style={{ display: "block", width: "100%" }}
            data-ad-format="fluid"
            data-ad-layout-key={layoutKey}
            data-ad-client={clientId}
            data-ad-slot={slotId}
          />
        ) : isArticleFormat ? (
          // 記事内広告（fluid / in-article）: Google 推奨の属性構成。
          // 外枠 (AD_CONTAINER_CLASS) は flex-col + items-center なので、幅を明示しないと ins が
          // 内容幅 0 に縮み「No slot size for availableWidth=0」で配信されない (2026-10-11 本番で実測)。
          // 2026-10-31 (オーナー決定 300×250 にそろえる): 記事内広告は箱の幅に合わせて大きさを決めるので、
          // 台帳の箱の幅 (300px) を渡す。幅 308px の本番の実測は 308×257 だった。
          <ins
            className="adsbygoogle"
            style={{ display: "block", width: fixedWidth ?? "100%", textAlign: "center" }}
            data-ad-layout="in-article"
            data-ad-format="fluid"
            data-ad-client={clientId}
            data-ad-slot={slotId}
          />
        ) : isMultiplexFormat ? (
          // Multiplex（関連コンテンツ型グリッド）: Google 推奨の autorelaxed 構成
          <ins
            className={`adsbygoogle ${reserveClass}`}
            style={{
              display: "block",
              width: "100%",
              ...reserveStyle,
            }}
            data-ad-format="autorelaxed"
            data-ad-client={clientId}
            data-ad-slot={slotId}
          />
        ) : fixedWidth !== undefined && slotBox && !responsiveFormat ? (
          // 固定の大きさの表示広告 (2026-10-31 オーナー決定: AdSense は全て 300×250)。data-ad-format を付けない
          // Google の固定サイズの広告コード。幅に合わせて伸びる広告は、積まれた右レールで 928×280、
          // 本文で 1200×280 まで広がっていた (同日の本番の実測)
          <ins
            className="adsbygoogle"
            style={{ display: "inline-block", width: fixedWidth, height: slotBox.height }}
            data-ad-client={clientId}
            data-ad-slot={slotId}
          />
        ) : (
          <ins
            className={`adsbygoogle ${reserveClass}`}
            style={{
              display: "block",
              width: "100%",
              ...reserveStyle,
            }}
            data-ad-client={clientId}
            data-ad-slot={slotId}
            data-ad-format={responsiveFormat ?? getResponsiveAdFormat(format)}
            // 幅の上限を持つ台帳の箱 (adsense-body-responsive) と右レールでは、スマホで親の幅を超えて画面いっぱいに広げない
            // (Google: 書き換えたレスポンシブのコードはこの行を外す。support.google.com/adsense/answer/9183363・2026-11-12 確認)
            data-full-width-responsive={slotBox?.maxWidth || responsiveFormat ? "false" : "true"}
          />
        )
      ) : (
        // 遅延ロード中のスペース確保（CLSの防止）。地の色は付けない (広告カードの中に別の面を作らない)
        <div className={reserveClass} style={{ width: "100%", ...reserveStyle }} />
      )}
    </div>
  );
}

/**
 * グローバルな型定義の拡張
 */
declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}
