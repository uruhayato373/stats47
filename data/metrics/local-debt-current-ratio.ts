import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const localDebtCurrentRatio: MetricConfig = {
  "key": "local-debt-current-ratio",
  "title": "地方債現在高の割合",
  "subtitle": "都道府県財政",
  "description": "都道府県の地方債現在高を、同じ年度の歳出決算総額で割った割合です。",
  "note": "分子の地方債現在高は、満期一括償還の地方債を返すために減債基金へ積み立てた額を除いた残高である (地方財政状況調査の扱い)。このため、県が公表する県債残高から計算した割合より低くなることがある。",
  "unit": "％",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010204",
    "cdCat01": "#D0130201",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 1975,
    "to": 2022,
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};
