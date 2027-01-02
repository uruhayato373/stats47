import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const companiesWithElectronicCommerceCount: MetricConfig = {
  "key": "companies-with-electronic-commerce-count",
  "title": "電子商取引をしている会社の数",
  "unit": "社",
  "category": "economy",
  "description": "インターネットなどのネットワークを使って商品の受注や発注をしている会社の数。ほかの会社との取引と、消費者との取引の両方を含む。",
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
      "description": "電子商取引をしている会社の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00200551",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000000292734",
        "table": "25_会社成立時期（7区分：全国のみ）・企業産業（大分類），電子商取引の状況別企業数－全国，都道府県，14大都市",
        "valueColumn": "電子商取引を行っている企業数/総数/Total",
        "dataYear": "2001年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00200551 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric companies-with-electronic-commerce-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric companies-with-electronic-commerce-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/companies-with-electronic-commerce-count.json"
      }
    },
    "displayName": "総務省統計局「事業所・企業統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00200551"
  },
  "seriesEnd": {
    "lastYear": 2001,
    "reason": "事業所・企業統計調査でこの項目の県別の表を確かめられた最後の回が2001年"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2001,
    "to": 2001
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
