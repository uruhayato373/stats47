import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dolphinCaptureCount: MetricConfig = {
  "key": "dolphin-capture-count",
  "title": "いるか類の捕獲頭数",
  "description": "1年間に捕獲されたいるか類の頭数。捕鯨業によるものは含まない。",
  "note": "定置網に入ったものなどを含む。海に面していない8県は対象外。値が無い県は、該当が無いか公表されていない。",
  "unit": "頭",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003104974",
    "cdCat01": "002",
    "displayName": "漁業・養殖業生産統計年報",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003104974"
  },
  "denominator": "none",
  "surveyId": "fishery-aquaculture-production",
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003073331",
        "cdCat01": "002",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003073331"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061295",
        "cdCat01": "002",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061295"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003049138",
        "cdCat01": "002",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003049138"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003020359",
        "cdCat01": "002",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003020359"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003012840",
        "cdCat01": "02",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003012840"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003008138",
        "cdCat01": "002",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003008138"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003001612",
        "cdCat01": "02",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003001612"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003228982",
        "cdTab": "150",
        "cdCat01": "110",
        "displayName": "漁業・養殖業生産統計年報",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003228982"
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
      2013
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
