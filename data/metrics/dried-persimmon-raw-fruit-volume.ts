import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const driedPersimmonRawFruitVolume: MetricConfig = {
  "key": "dried-persimmon-raw-fruit-volume",
  "title": "干し柿の加工に回された柿の量",
  "description": "干し柿の原料に使われた柿の量。",
  "note": "主な産地の県だけを調べた年があり、その年は調べた県の中での順位になる。値が無い県は、該当が無いか公表されていない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003408759",
    "cdTab": "160",
    "cdCat01": "100",
    "displayName": "特産果樹生産動態等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003408759"
  },
  "supplementalSources": [
    {
      "years": [2018, 2019, 2020, 2021, 2022, 2023],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "農林水産省「特産果樹生産動態等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500503",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
    {
      "years": [1984, 1986, 1987, 1988, 1989, 1991, 1993, 1994, 1995, 1996, 1997, 1999, 2001, 2007, 2011, 2013],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410684",
        "cdTab": "160",
        "displayName": "特産果樹生産動態等調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410684"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "special-fruit-production-survey",
  "seriesEnd": {
    "lastYear": 2023,
    "reason": "e-Stat にある県別の値は、表計算ファイルも含めて2023年が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [1984, 1986, 1987, 1988, 1989, 1991, 1993, 1994, 1995, 1996, 1997, 1999, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023]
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
