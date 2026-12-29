import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const shochuLicenseCount: MetricConfig = {
  "key": "shochu-license-count",
  "title": "単式蒸留焼酎の製造免許場の数",
  "subtitle": "いわゆる本格焼酎・泡盛など",
  "description": "単式蒸留焼酎の製造免許を受けている製造場の数。税務署が酒類の製造免許を与えた場所を、都道府県別に数えた値。",
  "note": "令和7年3月31日現在。免許の数で、実際にその年に単式蒸留焼酎を造った場所の数や、会社の数ではない。試験のための免許を含む。1つの場所が複数の品目の免許を持つことがあるため、品目どうしを足しても酒類の製造場の数にはならない。",
  "unit": "か所",
  "category": "miningindustry",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国税庁「国税庁統計年報」酒税 免許場数",
        "url": "https://www.nta.go.jp/publication/statistics/kokuzeicho/sake2024/pdf/08_menkyojosu.pdf",
        "license": "公共データ利用規約（第1.0版）準拠（国税庁の利用規約 https://www.nta.go.jp/chuijiko/copy.htm）。出典を明記しstats47が抽出・集計。"
      },
      "provenance": {
        "publicationIndexUrl": "https://www.nta.go.jp/publication/statistics/kokuzeicho/sake2024/shuzei.htm",
        "url": "https://www.nta.go.jp/publication/statistics/kokuzeicho/sake2024/pdf/08_menkyojosu.pdf",
        "pdfUrl": "https://www.nta.go.jp/publication/statistics/kokuzeicho/sake2024/pdf/08_menkyojosu.pdf",
        "pdfPage": 5,
        "table": "8-5 免許場数 (5) 都道府県別の免許場数",
        "valueColumn": "製造免許場数 単式蒸留焼酎",
        "dataYear": "令和6年度（令和7年3月31日現在）",
        "accessedAt": "2026-12-29",
        "extraction": "SHA-256を固定した原本の5ページをpdftotext -layoutで読み、県の行から列の値を取り出す。「-」は0とする（parse-prefecture-traits.mjs の parseLiquorLicenses）。stats47による加工。",
        "verification": "47都道府県の和が、表の全国計850と一致する。原本のSHA-256先頭16桁はc24b6263d8e935e0。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-prefecture-traits.mjs --metric shochu-license-count --write-local --out /tmp/shochu-license-count.json"
      }
    },
    "displayName": "国税庁「国税庁統計年報」酒税 免許場数",
    "url": "https://www.nta.go.jp/publication/statistics/kokuzeicho/sake2024/shuzei.htm"
  },
  "entities": [
    "prefecture"
  ],
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential"
  },
  "years": {
    "from": 2024,
    "to": 2024
  },
  "yearFormat": "fiscal",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "か所/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "国税庁が酒税法の免許の記録から数えた業務統計で、統計調査を原典としないため",
  "isActive": false
};
