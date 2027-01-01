import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const confectioneryHygieneMasterCount: MetricConfig = {
  "key": "confectionery-hygiene-master-count",
  "title": "製菓衛生師の免許を受けた人の数",
  "description": "お菓子づくりの国家資格である製菓衛生師の免許を、その都道府県で受けた人の累計。",
  "note": "年度末までに交付された免許の数。免許を受けた都道府県で数え、今住んでいる場所ではない。滋賀・京都・大阪・兵庫・和歌山・徳島の6府県は、関西広域連合がまとめて免許を出すため値が無い。",
  "unit": "人",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066855",
    "cdTab": "1290",
    "displayName": "衛生行政報告例",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066855"
  },
  "denominator": "none",
  "surveyId": "health-admin-report",
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048200",
        "cdTab": "1290",
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048200"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004027043",
        "cdTab": "1290",
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004027043"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
