import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dairyGrazingFarmCount: MetricConfig = {
  "key": "dairy-grazing-farm-count",
  "title": "放牧をしている酪農家の戸数",
  "description": "乳用牛を放牧している飼養者の数。",
  "note": "年の途中に一部の期間だけ放牧した場合を含む。",
  "unit": "戸",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003274411",
    "cdCat01": "002",
    "displayName": "畜産統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003274411"
  },
  "denominator": "none",
  "surveyId": "livestock-statistics",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003177654",
        "cdCat01": "002",
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003177654"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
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
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238207",
        "cdCat01": "110",
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238207"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218071",
        "cdCat01": "002",
        "displayName": "畜産統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218071"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "畜産統計調査の放牧状況の県別の表は2018年調査まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2004,
    "to": 2018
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
