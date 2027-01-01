import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const factoriesWithSiteUnder500m2: MetricConfig = {
  "key": "factories-with-site-under-500m2",
  "title": "敷地が500m²未満の工場の数",
  "description": "敷地の広さが500m²未満の製造業の事業所の数。",
  "note": "従業者30人以上の事業所が対象。2011年は経済センサス‐活動調査の値。",
  "unit": "事業所",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003144176",
    "cdCat01": "010000000",
    "cdCat02": "01",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003144176"
  },
  "denominator": "none",
  "surveyId": "industrial-statistics",
  "supplementalSources": [
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003133017",
        "cdCat01": "010000000",
        "cdCat02": "01",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003133017"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003097854",
        "cdCat01": "010000000",
        "cdCat02": "01",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097854"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094746",
        "cdCat01": "010000000",
        "cdCat02": "01",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094746"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003085518",
        "cdCat01": "010000000",
        "cdCat02": "01",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003085518"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003031578",
        "cdCat01": "010000000",
        "cdCat02": "01",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003031578"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014135",
        "cdCat01": "010000000",
        "cdCat02": "01",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014135"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003389780",
        "cdTab": "811",
        "cdCat01": "110",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389780"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに、2014年より後の工業統計調査のこの項目の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2007,
    "to": 2014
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "事業所/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
