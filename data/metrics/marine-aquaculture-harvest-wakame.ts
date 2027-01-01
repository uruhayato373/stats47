import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const marineAquacultureHarvestWakame: MetricConfig = {
  "key": "marine-aquaculture-harvest-wakame",
  "title": "養殖わかめの収獲量",
  "description": "海の養殖業でとれたわかめの量。",
  "note": "種苗の養殖は含まない。海に面していない8県は対象外。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004043326",
    "cdCat02": "1024",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name",
      "coverage": "coastal"
    },
    "displayName": "漁業・養殖業生産統計年報",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004043326"
  },
  "denominator": "none",
  "surveyId": "fishery-aquaculture-production",
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002118107",
        "cdCat02": "1024",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002118107"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002066971",
        "cdCat02": "1024",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002066971"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002018390",
        "cdCat02": "1024",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002018390"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003425256",
        "cdCat01": "330",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003425256"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001803976",
        "cdCat01": "024",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001803976"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003073370",
        "cdCat01": "024",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003073370"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003020376",
        "cdCat01": "024",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003020376"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061312",
        "cdCat01": "024",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061312"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003049155",
        "cdCat01": "024",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003049155"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003013100",
        "cdCat01": "23",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003013100"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094552",
        "cdCat01": "024",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094552"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003133395",
        "cdCat01": "024",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003133395"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003238561",
        "cdCat01": "340",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003238561"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003132196",
        "cdCat01": "024",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003132196"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003216660",
        "cdCat01": "024",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003216660"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003001700",
        "cdCat01": "24",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003001700"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003008149",
        "cdCat01": "024",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003008149"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003322147",
        "cdCat01": "024",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003322147"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094108",
        "cdCat01": "024",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094108"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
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
      2011,
      2012,
      2013,
      2014,
      2016,
      2017,
      2018,
      2019,
      2020,
      2021,
      2022,
      2023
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
