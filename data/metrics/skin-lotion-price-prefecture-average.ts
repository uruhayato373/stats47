import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const skinLotionPricePrefectureAverage: MetricConfig = {
  "key": "skin-lotion-price-prefecture-average",
  "title": "化粧水の価格",
  "subtitle": "県内の店の平均",
  "description": "小売物価統計調査の地域差指数を計算するために出した、都道府県ごとの化粧水の年平均価格。",
  "note": "県庁所在市だけの価格ではなく県ごとの算術平均。価格の数量や銘柄は調査で指定されたもの（この表には載っていない）。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003441558",
    "cdTab": "10",
    "cdCat01": "09661",
    "cdCat02": "00010",
    "displayName": "小売物価統計調査（動向編）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003441558"
  },
  "denominator": "none",
  "surveyId": "retail-price-trend-survey",
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "e-Stat のデータベースに2019年より後の県別の値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2019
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
    "isCalculated": false
  },
  "isActive": true
};
