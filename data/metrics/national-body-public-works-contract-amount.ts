import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalBodyPublicWorksContractAmount: MetricConfig = {
  "key": "national-body-public-works-contract-amount",
  "title": "国の機関が発注した公共工事の請負契約額",
  "unit": "百万円",
  "category": "construction",
  "description": "国や独立行政法人、高速道路会社などの政府関連企業が1年度に発注した、県内の工事の契約額の合計。",
  "note": "工事をした場所のある都道府県で数え、建設業者の所在地ではない。1件500万円以上の工事を対象に、調べた業者の回答から推計した値。推計の方法が変わる前の2020年度までは含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「建設工事受注動態統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600130",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "国の機関が発注した公共工事の請負契約額の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600130",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040456398",
        "table": "21-2_発注機関別、施工都道府県別／請負契約額（工事規模別）",
        "valueColumn": "工事規模/総数",
        "dataYear": "2021〜2025年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00600130.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric national-body-public-works-contract-amount --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric national-body-public-works-contract-amount --src-dir /tmp/stats47-estat-files --write-local --out /tmp/national-body-public-works-contract-amount.json"
      }
    },
    "displayName": "国土交通省「建設工事受注動態統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600130"
  },
  "seriesEnd": {
    "lastYear": 2025,
    "reason": "毎年度公表されている最新の年度である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2021,
    "to": 2025
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "construction-orders-statistics",
  "isActive": false
};
