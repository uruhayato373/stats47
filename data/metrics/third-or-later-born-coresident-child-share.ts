import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const thirdOrLaterBornCoresidentChildShare: MetricConfig = {
  "key": "third-or-later-born-coresident-child-share",
  "title": "同居する子供のうち第3子以降の割合",
  "description": "母親と同居している20歳以下の子供のうち、3番目以降に生まれた子の割合。",
  "note": "母親が15〜69歳の日本人の既婚女性である子が対象。出生順位は同居している兄弟姉妹の中での順で、家を出た兄や姉は数えない。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003032051",
    "cdCat01": "000",
    "cdCat03": "000",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "030",
        "040"
      ],
      "denominatorCodes": [
        "000"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003032051"
  },
  "denominator": "none",
  "surveyId": "census",
  "seriesEnd": {
    "lastYear": 2005,
    "reason": "国勢調査のこの集計は、e-Stat のデータベースに2005年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1995,
      2000,
      2005
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
