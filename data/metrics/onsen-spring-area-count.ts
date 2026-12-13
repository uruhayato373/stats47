import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const onsenSpringAreaCount: MetricConfig = {
  "key": "onsen-spring-area-count",
  "title": "温泉地数",
  "description": "環境省が毎年度末現在で集計する温泉地（宿泊施設のある場所）の数を都道府県別に示した値。",
  "note": "年度末（3月末）現在。令和6年度（2024年度）は令和7年3月末現在。宿泊施設のある場所を温泉地として数える（出典の注記）。出典の表は2013年度の値が翌年度の表の前年度欄と一致しないため2013年度を、2002年度の表は翌年度の前年度欄と合わないため2002年度を外している。1998・1999年度は空欄が多く列を確定できないため取り込まない。",
  "unit": "か所",
  "category": "tourism",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "環境省「温泉利用状況」",
        "url": "https://www.env.go.jp/nature/onsen/data/index.html",
        "license": "公共データ利用規約（第1.0版）（環境省ウェブサイト https://www.env.go.jp/mail.html）。出典を明記しstats47が抽出・集計。"
      },
      "provenance": {
        "openData": { "datasetId": "env-onsen-usage-by-prefecture", "version": "2025-03-31", "table": "温泉利用状況（年度別ページ）" },
        "publicationIndexUrl": "https://www.env.go.jp/nature/onsen/data/index.html",
        "url": "https://www.env.go.jp/nature/onsen/pdf/6-7_p_1.pdf（令和6年度）・https://www.env.go.jp/nature/onsen/pdf/6-7_p_2.pdf（平成10〜令和5年度）",
        "table": "温泉利用状況（年度別ページ）",
        "valueColumn": "温泉地数（表の3番目の数値列）",
        "dataYear": "2000〜2024年度（2002・2013年度を除く）",
        "accessedAt": "2026-12-12",
        "extraction": "非公開R2の原本manifestと原本（PDF2本）をSHA-256照合して復元し（台帳 open-data.fetch-recipes の取得定義）、pdftotext -layout の各ページから県の行を読む。数字の右端の位置を年度計の行の列にそろえて置く（packages/ops/src/open-data/lib/parse-culture-tourism.mjs の parseOnsenPage）。stats47による加工。",
        "verification": "年度ごとに47県の和＝その年度の年度計（全項目）を検算し、さらに翌年度のページの前年度の年度計と一致する年度・項目だけを使う。2002・2013年度は翌年度の前年度欄と不一致のため外した。原本のSHA-256先頭16桁は54f4099f2ac828bd（6-7_p_1.pdf）と08f19c851a2a5153（6-7_p_2.pdf）。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-culture-tourism.mjs --metric onsen-spring-area-count --write-local --out /tmp/onsen-spring-area-count.json（非公開R2の原本から復元。手元の原本を使う場合は --local-source を追加）"
      }
    },
    "displayName": "環境省「温泉利用状況」",
    "url": "https://www.env.go.jp/nature/onsen/data/index.html"
  },
  "entities": ["prefecture"],
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "years": { "from": 2000, "to": 2024 },
  "yearFormat": "fiscal",
  "display": { "conversionFactor": 1, "decimalPlaces": 0 },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      { "denominator": { "kind": "population", "per": 100000 }, "unit": "か所/10万人", "decimalPlaces": 2 },
      { "denominator": { "kind": "area", "per": 100 }, "unit": "か所/100km²", "decimalPlaces": 2 }
    ]
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "環境省が温泉法に基づく届出等を都道府県別に集計した行政統計で、標本調査を原典としないため",
  "isActive": true
};
