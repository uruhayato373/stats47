import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const regionalAllowanceNationalStandardRate: MetricConfig = {
  "key": "regional-allowance-national-standard-rate",
  "title": "地域手当の国基準の支給率",
  "description": "国の支給基準を当てはめた場合の、地方公共団体の職員の地域手当の平均の支給率。",
  "note": "国の基準で地域手当の対象となる地域が無い団体は0。団体が実際に支給している率ではない。各年4月1日時点の調査。都道府県の順位は都道府県の職員、市区町村の順位は市区町村の職員の値。市区町村の値は2008年と2013年で、政令指定都市を含まない。",
  "unit": "％",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003131977",
    "cdTab": "130",
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003131977"
  },
  "denominator": "none",
  "surveyId": "local-public-employee-salary",
  "supplementalSources": [
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003131733",
        "cdTab": "440",
        "displayName": "地方公務員給与実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003131733"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003131738",
        "cdTab": "440",
        "displayName": "地方公務員給与実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003131738"
      },
      "reason": "主出典の表に無い2008年を、同じ項目を同じ定義で載せた前の回の市区町村の表から補う",
      "entities": [
        "city"
      ]
    }
  ],
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースの表は2013年の調査まで"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2008,
      2013
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003132060",
    "cdTab": "130",
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003132060"
  },
  "subtitle": "調査の時点の支給基準"
};
