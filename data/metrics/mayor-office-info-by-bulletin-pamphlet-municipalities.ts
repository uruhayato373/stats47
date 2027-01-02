import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mayorOfficeInfoByBulletinPamphletMunicipalities: MetricConfig = {
  "key": "mayor-office-info-by-bulletin-pamphlet-municipalities",
  "title": "市町村長の部局が情報を提供した市町村の数",
  "subtitle": "機関誌・パンフレットなど",
  "description": "社会教育調査で、市町村長の部局が「機関誌（パンフレット等）」の方法で情報を提供した市町村の、都道府県ごとの数です。",
  "note": "2014年度の調査では項目が「機関紙、ポスター、パンフレット等」に変わったため、2010年度までの値です。都道府県内で実施した市町村の数で、市町村の数が多い都道府県ほど大きくなりやすい値です。調査の前年度1年間の実績で、複数回答の調査です。教育委員会は含みません。",
  "unit": "市町村",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003079784",
    "cdCat01": "300",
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
        "cdCat01": "220",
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
        "cdCat01": "110",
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
    "successorKey": "mayor-office-info-by-bulletin-poster-pamphlet-municipalities"
  },
  "denominator": "none",
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
