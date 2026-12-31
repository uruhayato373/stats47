import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fishingGuideBoatOperatingDays: MetricConfig = {
  "key": "fishing-guide-boat-operating-days",
  "title": "遊漁案内の船の年間使用日数",
  "description": "漁業地区の遊漁案内に使った船1隻当たりの、年間の平均使用日数。",
  "note": "海に面した都道府県の漁業地区を対象に数えた値で、漁業地区の外にあるものは含まない。",
  "unit": "日",
  "category": "tourism",
  "source": {
    "kind": "estat",
    "statsDataId": "0003259232",
    "cdCat01": "120",
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003259232"
  },
  "denominator": "none",
  "surveyId": "fishery-census",
  "seriesEnd": {
    "lastYear": 2003,
    "reason": "e-Stat のデータベースに、この項目の2003年より後の都道府県別の表が無い"
  },
  "entities": ["prefecture", "city"],
  "years": {
    "from": 2003,
    "to": 2003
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
  "isActive": true
};
