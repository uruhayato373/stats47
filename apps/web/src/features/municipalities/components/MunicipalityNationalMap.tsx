'use client';

import { useEffect, useRef, useState } from 'react';

import { Button } from '@stats47/components/atoms/ui/button';

import { ChartErrorState } from '@/components/charts/ChartState';

import { RankingMapChartClient } from '@/features/ranking/widgets';

import type { NavSurface } from '@/lib/analytics/events';

import type { MetricPresentation, TopoJSONTopology } from '@stats47/types';

import { NATIONAL_CITY_TOPOJSON_PATH } from '@/constants/static-assets';
import { TOKYO_ISLAND_EXCLUDE_CODES } from '@/constants/tokyo-islands';


interface Props {
  title: string;
  visualization: MetricPresentation;
  unit: string;
  decimalPlaces: number;
  /** 名前は形データが持つので渡さない (HTML を軽くする) */
  values: ReadonlyArray<{ areaCode: string; areaName?: string; value: number }>;
  /** 1 県だけを描くときの形データの URL。省くと全国 */
  topologyPath?: string;
  /** 地域を押したときに移る先 (コード → URL) */
  areaHrefs?: Readonly<Record<string, string>>;
  /** 移るときのクリック計測の導線名 */
  navSurface?: NavSurface;
}

/** 画面に入る少し前から読み始める */
const LOAD_MARGIN = '300px';
/** ブラウザが忙しくても、この時間で読み始める */
const IDLE_TIMEOUT_MS = 2000;

/**
 * 市区町村コロプレス (全国。`topologyPath` を渡すと 1 県)。形データ (圧縮後 約 180KB) と地図の部品は、地図が画面に入るまで読まない。
 * ページの初期表示を遅くしないため。読めなければ、そのことと表で読めることを枠の中に書き、読み直せるようにする。
 */
export function MunicipalityNationalMap({
  title,
  visualization,
  unit,
  decimalPlaces,
  values,
  topologyPath,
  areaHrefs,
  navSurface,
}: Props) {
  const anchor = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [topology, setTopology] = useState<TopoJSONTopology | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const element = anchor.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setVisible(true);
        observer.disconnect();
      },
      { rootMargin: LOAD_MARGIN },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    const load = () => {
      fetch(topologyPath ?? NATIONAL_CITY_TOPOJSON_PATH)
        .then((response) => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          return response.json() as Promise<TopoJSONTopology>;
        })
        .then((data) => {
          if (!cancelled) setTopology(data);
        })
        .catch(() => {
          if (!cancelled) setFailed(true);
        });
    };
    // デスクトップでは最初の画面に地図の頭が入るので、ブラウザが空いてから読む
    const idle = window.requestIdleCallback?.(load, { timeout: IDLE_TIMEOUT_MS });
    const timer = idle === undefined ? window.setTimeout(load, IDLE_TIMEOUT_MS) : undefined;
    return () => {
      cancelled = true;
      if (idle !== undefined) window.cancelIdleCallback?.(idle);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [visible, attempt, topologyPath]);

  if (failed) {
    return (
      <div className="flex h-full min-h-[420px] flex-col items-center justify-center gap-3" role="status">
        <ChartErrorState bordered={false} height={null} message="地図を読み込めませんでした。値は「表」で見られます" />
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setFailed(false);
            setAttempt((count) => count + 1);
          }}
        >
          地図を読み直す
        </Button>
      </div>
    );
  }

  // 枠・見出し・注記は持たない。都道府県のランキングと同じ「地図 | 表」の枠 (MapTableSplit) の地図の側に入り、
  // 高さは枠に合わせて伸びる (2026-11-26 オーナー判断で縦積みの単独の節をやめた)
  return (
    <div ref={anchor} className="h-full min-h-[420px]">
      {topology ? (
        <RankingMapChartClient
          rankingItem={{ title, unit, visualization, valueDisplay: { decimalPlaces } }}
          rankingValues={values}
          areaType="city"
          topology={topology}
          fitExcludeCodes={TOKYO_ISLAND_EXCLUDE_CODES}
          fitNationwide={topologyPath === undefined}
          areaHrefs={areaHrefs}
          navSurface={navSurface}
          bare
          colorViewSwitch
          municipalityValueText
          mapClassName="h-full min-h-[420px]"
        />
      ) : (
        <div className="h-full min-h-[420px] animate-pulse bg-muted/40" aria-hidden />
      )}
    </div>
  );
}
