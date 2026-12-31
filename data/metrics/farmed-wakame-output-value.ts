import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmedWakameOutputValue: MetricConfig = {
  "key": "farmed-wakame-output-value",
  "title": "養殖わかめの産出額",
  "description": "海面で養殖したわかめ類の産出額。",
  "note": "海で養殖した水産物の産出額。海のない県は含まない。",
  "unit": "百万円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001781905",
    "cdCat02": "021",
    "displayName": "漁業産出額",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001781905"
  },
  "denominator": "none",
  "surveyId": "fishery-output-statistics",
  "supplementalSources": [
    {
      "years": [
        2003,
        2004,
        2005,
        2006,
        2007,
        2008,
        2009,
        2010,
        2012,
        2013,
        2014,
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003235424",
        "cdTab": "10",
        "cdCat01": "0210",
        "displayName": "漁業産出額",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003235424"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年より後の養殖の品目別の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2003,
      2004,
      2005,
      2006,
      2007,
      2008,
      2009,
      2010,
      2012,
      2013,
      2014,
      2015,
      2017
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
