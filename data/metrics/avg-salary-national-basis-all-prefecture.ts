import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const avgSalaryNationalBasisAllPrefecture: MetricConfig = {
  "key": "avg-salary-national-basis-all-prefecture",
  "title": "全職種の職員 平均給与月額（国比較ベース）",
  "description": "時間外勤務手当などを除き、国家公務員の平均給与月額と同じ範囲にそろえた、地方公共団体の全職種の職員の平均給与月額。",
  "note": "各年4月1日時点の調査。都道府県の順位は都道府県の職員、市区町村の順位は市区町村の職員の値。市区町村の値は2008年と2013年で、政令指定都市を含まない。",
  "unit": "円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003132176",
    "cdTab": "570",
    "cdCat02": "10",
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003132176"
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
        "statsDataId": "0003131596",
        "cdTab": "570",
        "cdCat01": "10",
        "displayName": "地方公務員給与実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003131596"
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
        "statsDataId": "0003131560",
        "cdTab": "570",
        "cdCat01": "10",
        "displayName": "地方公務員給与実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003131560"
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003132155",
    "cdTab": "570",
    "cdCat01": "10",
    "zeroAsMissing": true,
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003132155"
  }
};
