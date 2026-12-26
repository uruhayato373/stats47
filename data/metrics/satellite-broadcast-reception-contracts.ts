import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const satelliteBroadcastReceptionContracts: MetricConfig = {
  "key": "satellite-broadcast-reception-contracts",
  "title": "衛星放送受信契約数",
  "description": "衛星放送の受信契約（衛星契約と特別契約）の数を都道府県別・市区町村別に比較する。",
  "note": "日本放送協会の集計。年度末（3月31日）の契約数。2011年度は東日本大震災と長野県北部の地震、2016年度は熊本地震で受信料が免除された地域の契約が一部含まれない。",
  "unit": "件",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010108",
    "cdCat01": "H770101",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0000020208",
    "cdCat01": "H770101",
    "displayName": "社会・人口統計体系（市区町村データ・廃置分合処理済）",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "from": 2000,
    "to": 2024,
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};
