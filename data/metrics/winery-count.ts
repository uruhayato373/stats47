import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const wineryCount: MetricConfig = {
  "key": "winery-count",
  "title": "ワイナリーの数",
  "subtitle": "ワインを造った、または出荷した製造場",
  "description": "果実酒の製造免許があり、2024年にワインを造ったか出荷した実績のある製造場の数。",
  "note": "2024年1月から12月までの実績による。全国計は519場。佐賀県は原典で「-」と書かれ、県の和が全国計と一致するため0とした。ワインはぶどうを原料とする果実酒と甘味果実酒を指し、りんごなどの酒だけを造る場所は含まない。輸入した原料で造る場所も含むため、県内のぶどうを使う場所の数ではない。",
  "unit": "か所",
  "category": "miningindustry",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国税庁「酒類製造業及び酒類卸売業の概況（令和7年調査分）」",
        "url": "https://www.nta.go.jp/taxes/sake/shiori-gaikyo/seizo_oroshiuri/r07/pdf/all.pdf",
        "license": "公共データ利用規約（第1.0版）準拠（国税庁の利用規約 https://www.nta.go.jp/chuijiko/copy.htm）。出典を明記しstats47が抽出・集計。"
      },
      "provenance": {
        "publicationIndexUrl": "https://www.nta.go.jp/taxes/sake/shiori-gaikyo/seizo_oroshiuri/index.htm",
        "url": "https://www.nta.go.jp/taxes/sake/shiori-gaikyo/seizo_oroshiuri/r07/pdf/all.pdf",
        "pdfUrl": "https://www.nta.go.jp/taxes/sake/shiori-gaikyo/seizo_oroshiuri/r07/pdf/all.pdf",
        "pdfPage": 42,
        "table": "表38 都道府県別のワイナリー数",
        "valueColumn": "ワイナリー数（場）",
        "dataYear": "2024年1月1日〜12月31日",
        "accessedAt": "2026-12-29",
        "extraction": "SHA-256を固定した原本の42ページをpdftotext -layoutで読み、県名と数の組を取り出す（parse-prefecture-traits.mjs の parseWineryCounts）。stats47による加工。",
        "verification": "47都道府県の和が、表の全国計519と一致する。原本のSHA-256先頭16桁は74ba7c6cf6e31de4。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-prefecture-traits.mjs --metric winery-count --write-local --out /tmp/winery-count.json"
      }
    },
    "displayName": "国税庁「酒類製造業及び酒類卸売業の概況（令和7年調査分）」",
    "url": "https://www.nta.go.jp/taxes/sake/shiori-gaikyo/seizo_oroshiuri/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential"
  },
  "years": {
    "from": 2024,
    "to": 2024
  },
  "yearFormat": "calendar",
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
  "surveyScopeReason": "国税庁の酒類業の実態調査と免許の記録による業務統計で、基幹統計・一般統計の台帳に無いため",
  "isActive": false
};
