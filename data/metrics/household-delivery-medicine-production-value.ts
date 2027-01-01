import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const householdDeliveryMedicineProductionValue: MetricConfig = {
  "key": "household-delivery-medicine-production-value",
  "title": "置き薬の生産金額",
  "description": "都道府県内の製造所で生産した配置用家庭薬（置き薬）の金額。",
  "note": "販売員が家庭に薬箱を置き、使った分だけ代金を受け取る薬。生産の無い県は0。",
  "unit": "百万円",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003139153",
    "cdTab": "190",
    "cdCat02": "100",
    "displayName": "薬事工業生産動態統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003139153"
  },
  "denominator": "none",
  "surveyId": "pharmaceutical-production-statistics",
  "seriesEnd": {
    "lastYear": 2004,
    "reason": "e-Stat のデータベースに2015年より後の年間の県別の表が無い（月ごとの表だけになった）"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2000,
    "to": 2004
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
