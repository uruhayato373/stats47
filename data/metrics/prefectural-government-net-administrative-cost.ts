import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const prefecturalGovernmentNetAdministrativeCost: MetricConfig = {
  "key": "prefectural-government-net-administrative-cost",
  "title": "県庁の行政にかかる純コスト",
  "unit": "百万円",
  "category": "administrativefinancial",
  "description": "都道府県の行政サービスにかかった費用から、使用料などの収入を引いた額。職員の給与や補助金のほか、減価償却費など現金の出ない費用も含む。",
  "note": "東京都庁・北海道庁・大阪府庁・京都府庁を含む。都道府県庁の一般会計等の決算で、県内の市区町村や公営企業の分は含まない。国の示した統一の基準でつくった財務書類の値で、2016年度などは書類がまだできていない県の値が無い。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "総務省「統一的な基準による財務書類から得られる情報に関する調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00200253",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "県庁の行政にかかる純コストの県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00200253",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040412481",
        "table": "【都道府県】統一的な基準による財務書類に関する情報（詳細版）",
        "valueColumn": "(単位:百万円)/純行政コスト",
        "dataYear": "2016〜2023年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00200253.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric prefectural-government-net-administrative-cost --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric prefectural-government-net-administrative-cost --src-dir /tmp/stats47-estat-files --write-local --out /tmp/prefectural-government-net-administrative-cost.json"
      }
    },
    "displayName": "総務省「統一的な基準による財務書類から得られる情報に関する調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00200253"
  },
  "seriesEnd": {
    "lastYear": 2023,
    "reason": "2023年度の決算が最新"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2016,
    "to": 2023
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "local-government-financial-statements",
  "isActive": false
};
