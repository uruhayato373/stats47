import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const governorOfficeInfoByBulletinPamphlet: MetricConfig = {
  "key": "governor-office-info-by-bulletin-pamphlet",
  "title": "知事の部局の情報提供の実施状況",
  "subtitle": "機関誌・パンフレットなど",
  "description": "社会教育調査で、都道府県の知事の部局が「機関誌（パンフレット等）」の方法で情報を提供したかを、実施は1、未実施は0で示した値です。",
  "note": "2014年度の調査では項目が「機関紙、ポスター、パンフレット等」に変わったため、2010年度までの値です。値は実施が1、未実施が0で、多くの都道府県が同じ順位になります。調査の前年度1年間の実績で、複数回答の調査です。教育委員会は含みません。",
  "unit": "団体",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003079784",
    "cdCat01": "220",
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003079784",
    "cdTab": "040"
  },
  "surveyId": "social-education-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2004,
      2007,
      2010
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "supplementalSources": [
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003021816",
        "cdCat01": "140",
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003021816",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -1
        }
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003101215",
        "cdCat01": "040",
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003101215",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -1
        }
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2010,
    "reason": "2014年度の調査から項目の名前と範囲の書き方が変わった",
    "successorKey": "governor-office-info-by-bulletin-poster-pamphlet"
  },
  "denominator": "none",
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
