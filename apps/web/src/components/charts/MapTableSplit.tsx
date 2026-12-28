"use client";

import { useState, type ReactNode } from "react";

import { cn } from "@stats47/components";
import { Tabs, TabsList, TabsTrigger } from "@stats47/components/atoms/ui/tabs";
import { Map as MapIcon, Table as TableIcon } from "lucide-react";

import { trackUiInteraction } from "@/lib/analytics/events";

export type MapTableTab = "map" | "table";

interface MapTableSplitProps {
  /** 地図 (1 インスタンスだけ描く。2 つマウントすると地図の部品が二重に動く) */
  map: ReactNode;
  /** 表 */
  table: ReactNode;
  /** 狭い幅で最初に見せる側 (既定は地図) */
  defaultTab?: MapTableTab;
  /** 2 つのパネルの上に重ねるもの (読み込み中の幕など) */
  overlay?: ReactNode;
}

/**
 * 狭い幅: 選んでいない側を隠す (タブ切替として振る舞う)。広い幅: タブ選択に関係なく両方表示する。
 *
 * hidden 属性ではなく Tailwind の `hidden` クラスで隠す。hidden 属性は preflight の
 * `[hidden]{display:none!important}` が表示指定にレイヤー順で勝ち、両方を並べる幅で表が消えていた。
 */
function panelClassName(isActive: boolean, className: string) {
  return cn("min-w-0", isActive ? "block" : "hidden @min-[640px]/viz:block", className);
}

/**
 * 地図と表を 1 つの枠の中に並べる (都道府県と市区町村のランキングで共用。2026-11-26 に都道府県の部品から切り出した)。
 *
 * 並べ方は画面の幅ではなく部品の幅 (@container/viz) で決める: 640px (地図 260px + 表 380px) 以上は
 * 「地図 | 表」の横並び (840px からは地図を 460px に止める)、未満 (スマホ) はタブで切り替える。サイドバーの開閉や右レールの有無に関係なく並びが決まる。
 * Tailwind はソースの文字列からクラスを作るので、境界の @min-[640px]/viz は組み立てずに書く。
 * 地図は表と同じ高さに伸び、表の左には線を 1 本だけ引く (カードどうしの余白を置かない)。
 */
export function MapTableSplit({ map, table, defaultTab = "map", overlay }: MapTableSplitProps) {
  const [activeTab, setActiveTab] = useState<MapTableTab>(defaultTab);

  return (
    <div className="@container/viz relative w-full">
      <Tabs
        value={activeTab}
        className="border-b px-4 py-2 @min-[640px]/viz:hidden"
        onValueChange={(value) => {
          const next: MapTableTab = value === "table" ? "table" : "map";
          setActiveTab(next);
          // 計測はこの部品だけが送る (呼び出し側に任せると、市区町村のランキングのように送り忘れるページが出る)
          trackUiInteraction({ action: "tab_switch", target: next });
        }}
      >
        <TabsList aria-label="地図と表の切り替え" className="grid min-h-[52px] w-full grid-cols-2">
          <TabsTrigger value="map" className="flex min-h-11 items-center gap-1.5">
            <MapIcon className="size-4" aria-hidden="true" />
            地図
          </TabsTrigger>
          <TabsTrigger value="table" className="flex min-h-11 items-center gap-1.5">
            <TableIcon className="size-4" aria-hidden="true" />
            表
          </TabsTrigger>
        </TabsList>
      </Tabs>
      {overlay}
      {/* 地図は表と同じ高さ (約 450px) で、日本は縦長なので幅は 460px あれば収まる。それより広げても左右の海が増えるだけなので、
          部品が 840px (地図 460px + 表 380px) を超えたら地図を 460px に止め、残りを表に回す (表の列は比率どおりに伸びる) */}
      <div className="@min-[640px]/viz:grid @min-[640px]/viz:grid-cols-[minmax(0,1fr)_380px] @min-[840px]/viz:grid-cols-[460px_minmax(0,1fr)]">
        {/* 狭い幅は地図だけを 420px で描く。並べる幅では表と同じ高さに伸ばす (最低 440px) */}
        <div data-viz-panel="map" className={panelClassName(activeTab === "map", "h-[420px] @min-[640px]/viz:h-auto @min-[640px]/viz:min-h-[440px]")}>
          {map}
        </div>
        <div data-viz-panel="table" className={panelClassName(activeTab === "table", "px-2.5 py-2 @min-[640px]/viz:border-l")}>
          {table}
        </div>
      </div>
    </div>
  );
}
