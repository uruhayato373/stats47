import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const localAllocationTaxRatioPrefFinance: MetricConfig = {
  "key": "local-allocation-tax-ratio-pref-finance",
  "title": "地方交付税割合",
  "subtitle": "都道府県財政",
  "description": "都道府県財政の地方交付税収入を、歳入決算総額で割り、100倍した割合。",
  "note": "歳入に占める地方交付税の構成比を示す。割合が低くても、地方税など他の歳入構成や歳入総額を併せて見なければ財政力の高低は判断できない。受け取る金額の順位は、指標「地方交付税」のランキングで確認できる。",
  "seoNote": "歳入に占める割合の順位で、受け取る金額の順位とは異なります。",
  "unit": "％",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010204",
    "cdCat01": "#D0210201",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 1975,
    "to": 2022
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};
