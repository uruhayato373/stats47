import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const exteriorWallPaintingFee: MetricConfig = {
  "key": "exterior-wall-painting-fee",
  "title": "外壁塗装費",
  "subtitle": "1平方メートルあたり",
  "description": "2階建て一戸建ての窯業系サイディング外壁140～160平方メートルをシリコン樹脂系塗料で3回塗る工事の費用。足場の設置、高圧洗浄、シーリングの打ち替え、材料費を含む。",
  "note": "値は都道府県庁所在市（東京都は特別区部）の年平均価格で、県全体の値ではない。調べる商品の規格は途中で見直されることがある。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003420453",
    "cdTab": "10",
    "cdCat01": "0020",
    "cdCat02": "03178",
    "areaRemap": "capital-city-code",
    "displayName": "小売物価統計調査（動向編）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003420453"
  },
  "denominator": "none",
  "surveyId": "retail-price-trend-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2025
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
  "isActive": true,
};
