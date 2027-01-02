import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const annualFreightImportWeight: MetricConfig = {
  "key": "annual-freight-import-weight",
  "title": "事業所が海外から受け入れた荷物の重さ",
  "unit": "千t",
  "category": "infrastructure",
  "description": "県内の鉱業・製造業・卸売業・倉庫業の事業所が1年間に輸入した荷物の重さ。",
  "note": "荷物が届いた事業所のある都道府県で数え、陸揚げした港のある都道府県ではない。倉庫業の事業所が受け入れた輸入は調べていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「全国貨物純流動調査（物流センサス）」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600620",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "事業所が海外から受け入れた荷物の重さの県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600620",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040041167",
        "table": "1．年間出入荷〔年間調査〕_3-1-8_都道府県・品類別年間輸入量 －重量－",
        "valueColumn": "合計/(トン)",
        "dataYear": "2015〜2021年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00600620.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric annual-freight-import-weight --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric annual-freight-import-weight --src-dir /tmp/stats47-estat-files --write-local --out /tmp/annual-freight-import-weight.json"
      }
    },
    "displayName": "国土交通省「全国貨物純流動調査（物流センサス）」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600620"
  },
  "seriesEnd": {
    "lastYear": 2021,
    "reason": "この調査の最も新しい回が2021年である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2015, 2021]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "net-freight-flow-census",
  "isActive": false
};
