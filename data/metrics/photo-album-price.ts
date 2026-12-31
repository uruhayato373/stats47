import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const photoAlbumPrice: MetricConfig = {
  "key": "photo-album-price",
  "title": "アルバムの価格",
  "subtitle": "文房具",
  "description": "写真などを整理するアルバムの価格。",
  "note": "値は都道府県庁所在市（東京都は特別区部）の年平均価格で、県全体の値ではない。数量や規格は、調査の年によって見直されている。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003420453",
    "cdTab": "10",
    "cdCat01": "0020",
    "cdCat02": "09123",
    "areaRemap": "capital-city-code",
    "displayName": "小売物価統計調査（動向編）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003420453"
  },
  "denominator": "none",
  "surveyId": "retail-price-trend-survey",
  "seriesEnd": {
    "lastYear": 2011,
    "reason": "小売物価統計調査の動向編の表で、この品目の値があるのは2011年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2005,
    "to": 2011
  },
  "yearExclusions": [
    {
      "years": [
        2000,
        2001,
        2002,
        2003,
        2004
      ],
      "kind": "definition-change",
      "reason": "2005年に都市の平均が799.5円（2004年）から1,167.4円へ大きく変わり、調べる商品の規格が変わったとみられ、前後を比べられないため"
    }
  ],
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
