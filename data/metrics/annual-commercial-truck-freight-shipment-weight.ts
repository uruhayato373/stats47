import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const annualCommercialTruckFreightShipmentWeight: MetricConfig = {
  "key": "annual-commercial-truck-freight-shipment-weight",
  "title": "営業用トラックで出荷された荷物の重さ",
  "unit": "千t",
  "category": "infrastructure",
  "description": "県内の事業所が1年間に送り出した荷物のうち、主に運送会社のトラックで運ばれたものの重さ。",
  "note": "荷物ごとに最も長い距離を運んだ輸送手段で分ける。鉱業・製造業・卸売業・倉庫業の事業所から出る荷物だけを数え、農家・小売店・個人が送る荷物は含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「全国貨物純流動調査（物流センサス）」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600620",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "営業用トラックで出荷された荷物の重さの県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600620",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040041169",
        "table": "1．年間出入荷〔年間調査〕_3-1-10_都道府県・代表輸送機関別年間出荷量（品類別） －重量－",
        "valueColumn": "合計/トラック/営業用トラック/(トン)",
        "dataYear": "2015〜2021年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00600620.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric annual-commercial-truck-freight-shipment-weight --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric annual-commercial-truck-freight-shipment-weight --src-dir /tmp/stats47-estat-files --write-local --out /tmp/annual-commercial-truck-freight-shipment-weight.json"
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
