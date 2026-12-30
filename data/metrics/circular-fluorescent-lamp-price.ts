import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const circularFluorescentLampPrice: MetricConfig = {
  "key": "circular-fluorescent-lamp-price",
  "title": "環形蛍光ランプの価格",
  "subtitle": "1パック（2本入り）",
  "description": "30形の環形蛍光ランプで、定格寿命9,000～12,000時間の指定された商品。",
  "note": "値は都道府県庁所在市（東京都は特別区部）の年平均価格で、県全体の値ではない。調べる商品の規格は途中で見直されることがある。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003420453",
    "cdTab": "10",
    "cdCat01": "0020",
    "cdCat02": "04352",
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
    "from": 2017,
    "to": 2025
  },
  "yearExclusions": [
    {
      "years": [
        2000,
        2001,
        2002,
        2003,
        2004,
        2005,
        2006,
        2007,
        2008,
        2009,
        2010,
        2011,
        2012,
        2013,
        2014,
        2015,
        2016
      ],
      "kind": "definition-change",
      "reason": "2017年に価格の単位が「1本」から「1パック」に変わり、それより前とは比べられないため（総務省統計局「基本銘柄の新旧対照表」 https://www.stat.go.jp/data/kouri/doukou/3.html ）"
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
  "isActive": true,
};
