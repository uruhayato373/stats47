import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const textileRawMaterialWholesaleAnnualSales: MetricConfig = {
  "key": "textile-raw-material-wholesale-annual-sales",
  "title": "繊維原料の卸売の年間販売額",
  "description": "商業統計調査の「繊維原料卸売業」の事業所の、年間商品販売額の合計。",
  "note": "調査の前の1年間の販売額。卸売の取引は本社や支社が集まる都市部の県が大きくなる。値が伏せられた県は順位に含まれない。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003149486",
    "cdCat01": "0134000",
    "cdCat02": "5111",
    "displayName": "商業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003149486"
  },
  "denominator": "none",
  "surveyId": "commercial-statistics",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに、2014年より後の商業統計調査の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2014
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
