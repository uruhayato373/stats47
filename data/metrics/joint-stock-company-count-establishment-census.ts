import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const jointStockCompanyCountEstablishmentCensus: MetricConfig = {
  "key": "joint-stock-company-count-establishment-census",
  "title": "株式会社の数",
  "unit": "社",
  "category": "economy",
  "description": "事業所・企業統計調査で数えた株式会社の数。",
  "note": "会社の数で、本社・本店のある県で数える。支店や工場の数は含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "総務省統計局「事業所・企業統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00200551",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "株式会社の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00200551",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000000290228",
        "table": "3_企業産業（大分類），経営組織（3区分）別企業数－全国，都道府県，14大都市，13大都市圏（平成16年・13年）",
        "valueColumn": "A~Q/全産業/総数Total/株式/会社/増加率/(%)/(b)",
        "dataYear": "1999〜2004年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00200551 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric joint-stock-company-count-establishment-census --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric joint-stock-company-count-establishment-census --src-dir /tmp/stats47-estat-files --write-local --out /tmp/joint-stock-company-count-establishment-census.json"
      }
    },
    "displayName": "総務省統計局「事業所・企業統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00200551"
  },
  "seriesEnd": {
    "lastYear": 2004,
    "reason": "事業所・企業統計調査でこの項目の県別の表を確かめられた最後の回が2004年"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [1999, 2001, 2004]
  },
  "yearFormat": "calendar",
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
  "surveyId": "establishment-enterprise-census-survey",
  "isActive": false
};
