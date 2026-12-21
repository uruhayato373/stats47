"use client";

import { useState } from "react";

import { Button, buttonVariants } from "@stats47/components/atoms/ui/button";
import { CAPITAL_CITY_SCOPE, PREFECTURE_SCOPE, type RankingAreaScope } from "@stats47/ranking";
import { Download } from "lucide-react";

import { SurfaceCard } from "@/components/surface";

import type { AreaType } from "@/features/area";
import { findDataProductForRanking, ProductItem } from "@/features/products";

import {
  setDeclaredPurpose,
  trackContactClick,
  trackCsvDownload,
  trackCsvDownloadPurpose,
  type CsvDownloadPurpose,
} from "@/lib/analytics/events";

import { CONTACT_FORM_URL } from "@/config/site";

const PURPOSE_OPTIONS: ReadonlyArray<{ value: CsvDownloadPurpose; label: string }> = [
  { value: "work", label: "業務の資料" },
  { value: "study", label: "学習・研究" },
  { value: "media", label: "報道・執筆" },
  { value: "personal", label: "個人の関心" },
  { value: "other", label: "その他" },
];

type SurveyState = "hidden" | "asking" | "answered";

const MAP_FORMATS = [
  { format: "kml", label: "KML" },
  { format: "geojson", label: "GeoJSON" },
] as const;

interface DataUsageCardProps {
  rankingKey: string;
  areaType: AreaType;
  displayInfo: {
    title: string;
    subtitle: string;
  };
  yearCount?: number;
  normalizationType?: string;
  hasAllBases?: boolean;
  /** 17 分類。「業務の資料」と答えた人に、その分野のデータ集を案内するために使う */
  categoryKey?: string | null;
  /**
   * 47 行が県の値か県庁所在市の値か。表・地図と同じ定義から案内の文を決める。
   * 家計調査の CSV は県庁所在市の値なのに「47都道府県」と書いていた (2026-12-21 KAKEI-AREA-LABEL-01)
   */
  areaScope?: RankingAreaScope;
}

export function DataUsageCard({
  rankingKey,
  yearCount,
  normalizationType,
  hasAllBases,
  categoryKey,
  areaScope = PREFECTURE_SCOPE,
}: DataUsageCardProps) {
  const isCapitalCity = areaScope.name === CAPITAL_CITY_SCOPE.name;
  const workProduct = findDataProductForRanking(rankingKey, categoryKey);
  const [survey, setSurvey] = useState<SurveyState>("hidden");
  const [answer, setAnswer] = useState<CsvDownloadPurpose | null>(null);
  // 年が 1 つの指標は時系列ではないので「1年分の時系列」と書かない (2026-11-26)
  const yearText = yearCount && yearCount > 1 ? `${yearCount}年分の時系列を含む` : yearCount === 1 ? "1年分の" : "";

  // 全基準があればまとめてDL、なければ現在の基準でDL
  const basis = hasAllBases ? "all-bases" : (normalizationType ?? "original");
  const href = `/api/ranking/${encodeURIComponent(rankingKey)}/download?format=csv&basis=${basis}`;
  // 地図は 1 系列の塗り分けなので、全基準まとめ (all-bases) ではなく表示中の基準を使う
  const mapBasis = normalizationType ?? "original";

  const handleAnswer = (purpose: CsvDownloadPurpose) => {
    trackCsvDownloadPurpose({ rankingKey, purpose });
    setDeclaredPurpose(purpose);
    setAnswer(purpose);
    setSurvey("answered");
  };

  return (
    <SurfaceCard className="border-primary/20 bg-primary/5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-primary">このデータを使う</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {isCapitalCity ? "47県庁所在市（東京都は区部）" : "47都道府県"}{yearText ? ` × ${yearText}` : "の"}データをCSVでダウンロード。クレジット表記すれば無料で商用利用できます。
          </p>
        </div>
        <a href={href} onClick={() => {
              trackCsvDownload({ rankingKey, yearCode: "all" });
              if (survey === "hidden") setSurvey("asking");
            }} data-slot="button" className={buttonVariants({ variant: "default", size: "sm", className: "shrink-0 self-start sm:self-auto" })}>
            <Download className="h-4 w-4" />
            ダウンロード
          </a>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        {isCapitalCity ? "地図用（最新年・県庁所在市の値で都道府県を塗り分け）" : "地図用（最新年・都道府県の塗り分け）"}:{" "}
        {MAP_FORMATS.map((m, i) => (
          <span key={m.format}>
            {i > 0 && " / "}
            {/* 検索エンジンに KML・GeoJSON を辿らせないため <a href> ではなくボタンにする (Dataset 構造化データは CSV と JSON だけを指す) */}
            <Button
              type="button"
              variant="link"
              size="xs"
              // 押せることが分かるよう、文中のリンクと同じく下線を付ける
              className="underline"
              onClick={() => {
                trackCsvDownload({ rankingKey, yearCode: "latest", fileExtension: m.format });
                if (survey === "hidden") setSurvey("asking");
                window.location.href = `/api/ranking/${encodeURIComponent(rankingKey)}/download?format=${m.format}&basis=${mapBasis}`;
              }}
            >
              {m.label}
            </Button>
          </span>
        ))}
        。Google マイマップ・Google Earth・QGIS で開けます。
      </p>
      {/* 常に出す (2026-11-04)。以前は CSV を落として「業務」と答えた人にしか出ず、ランキングからの商品クリックが 0 件だった */}
      {workProduct && (
        <ProductItem product={workProduct} layout="row" surface="ranking_product" placement="ranking_data_card" />
      )}

      {survey === "asking" && (
        <div className="mt-3 border-t border-primary/20 pt-3">
          <p className="text-sm text-foreground">
            よろしければ用途を教えてください（任意・匿名）
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {PURPOSE_OPTIONS.map((option) => (
              <Button
                key={option.value}
                variant="outline"
                size="sm"
                onClick={() => handleAnswer(option.value)}
              >
                {option.label}
              </Button>
            ))}
            <Button variant="ghost" size="sm" onClick={() => setSurvey("answered")}>
              答えない
            </Button>
          </div>
        </div>
      )}

      {survey === "answered" && answer && (
        <div className="mt-3 border-t border-primary/20 pt-3 text-sm text-muted-foreground">
          ご回答ありがとうございます。
          {answer === "study" && (
            <>
              {" "}レポートや論文で使うときは、このページの出典欄にある調査名と、加工した場合は「stats47 にて加工」を出典に書いてください。
            </>
          )}
          {answer === "work" && (
            <>
              {" "}業務で統計を集める作業について、お話を聞かせていただける方は{" "}
              <a
                href={CONTACT_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackContactClick({ source: "csv-download-survey" })}
                className="text-primary underline underline-offset-2"
              >
                お問い合わせフォーム
              </a>
              からご連絡ください。
            </>
          )}
        </div>
      )}
    </SurfaceCard>
  );
}
