import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const businessHotelRoomOccupancyRate: MetricConfig = {
  "key": "business-hotel-room-occupancy-rate",
  "title": "ビジネスホテルの客室稼働率",
  "description": "ビジネスホテルで、使える客室のうち実際に使われた客室の割合。",
  "note": "宿泊施設を対象にした調査の年間の値。小さい施設は抽出して調べた推計。",
  "unit": "％",
  "category": "tourism",
  "source": {
    "kind": "estat",
    "statsDataId": "0003313904",
    "cdCat01": "140",
    "timeScope": "annual",
    "displayName": "宿泊旅行統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003313904"
  },
  "denominator": "none",
  "surveyId": "accommodation-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに、この区分の2016年より後の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2016
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
