import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const onsenFlowRate: MetricConfig = {
  "key": "onsen-flow-rate",
  "title": "温泉の湧出量",
  "description": "環境省が毎年度末現在で集計する温泉の湧出量（自噴と動力の合計。1分あたりのリットル）を都道府県別に示した値。",
  "note": "年度末（3月末）現在。令和6年度（2024年度）は令和7年3月末現在。令和6年度〜平成25年度（2013年度）の表は湧出量の「計」の列、平成24年度（2012年度）以前の表は自噴と動力の和を用いる（公表値は各項目を整数に丸めるため両者は1 L/分以内で異なることがある）。2002年度の表は翌年度の前年度欄と合わないため外している。1998・1999年度は空欄が多く列を確定できないため取り込まない。",
  "unit": "L/分",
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
        "valueColumn": "湧出量 計（20列の表）または 自噴＋動力（19列の表）",
        "dataYear": "2000〜2024年度（2002年度を除く）",
        "accessedAt": "2026-12-12",
        "extraction": "非公開R2の原本manifestと原本（PDF2本）をSHA-256照合して復元し（fetch recipe: data/open-data/fetch/recipes.json）、pdftotext -layout の各ページから県の行を読む。数字の右端の位置を年度計の行の列にそろえて置く（packages/ops/src/open-data/lib/parse-culture-tourism.mjs の parseOnsenPage）。stats47による加工。",
        "verification": "年度ごとに47県の和＝その年度の年度計（全項目）を検算し、さらに翌年度のページの前年度の年度計と一致する年度・項目だけを使う。湧出量は丸めの差を全国の和で5 L/分以内として許す（実測の差は最大でも数 L/分）。2002年度は翌年度の前年度欄と不一致のため外した。原本のSHA-256先頭16桁は54f4099f2ac828bd（6-7_p_1.pdf）と08f19c851a2a5153（6-7_p_2.pdf）。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-culture-tourism.mjs --metric onsen-flow-rate --write-local --out /tmp/onsen-flow-rate.json（非公開R2の原本から復元。手元の原本を使う場合は --local-source を追加）"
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
  "calculation": { "isCalculated": false },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "環境省が温泉法に基づく届出等を都道府県別に集計した行政統計で、標本調査を原典としないため",
  "isActive": true
};
