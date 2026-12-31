import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const portableAudioPlayerPrice: MetricConfig = {
  "key": "portable-audio-player-price",
  "title": "携帯音楽プレーヤーの価格",
  "subtitle": "携帯型オーディオプレーヤー",
  "description": "持ち歩いて音楽を聴くプレーヤーの価格。",
  "note": "値は都道府県庁所在市（東京都は特別区部）の年平均価格で、県全体の値ではない。数量や規格は、調査の年によって見直されている。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003420453",
    "cdTab": "10",
    "cdCat01": "0020",
    "cdCat02": "09035",
    "areaRemap": "capital-city-code",
    "displayName": "小売物価統計調査（動向編）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003420453"
  },
  "denominator": "none",
  "surveyId": "retail-price-trend-survey",
  "seriesEnd": {
    "lastYear": 2021,
    "reason": "小売物価統計調査の動向編の表で、この品目の値があるのは2021年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2009,
    "to": 2021
  },
  "yearExclusions": [
    {
      "years": [
        2007,
        2008
      ],
      "kind": "definition-change",
      "reason": "2009年に都市の平均が22,467.5円（2008年）から14,765.3円へ大きく変わり、調べる商品の規格が変わったとみられ、前後を比べられないため"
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
