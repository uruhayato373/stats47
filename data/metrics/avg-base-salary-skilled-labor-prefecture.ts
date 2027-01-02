import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const avgBaseSalarySkilledLaborPrefecture: MetricConfig = {
  "key": "avg-base-salary-skilled-labor-prefecture",
  "title": "技能労務職員（用務員・運転手など） 平均給料月額",
  "description": "地方公共団体の技能労務職員の平均給料月額（手当を含まない本給）。",
  "note": "清掃、学校給食、守衛、用務員、自動車運転などの仕事をする職員が対象。各年4月1日時点の調査。原表は該当する職員がいない市区町村を0としている。職員が少ない一部の市区町村は秘匿されている。都道府県の順位は都道府県の職員、市区町村の順位は市区町村の職員の値。市区町村の値は2008年と2013年で、政令指定都市を含まない。",
  "unit": "円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003131761",
    "cdTab": "540",
    "cdCat01": "10",
    "zeroAsMissing": true,
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003131761"
  },
  "denominator": "none",
  "surveyId": "local-public-employee-salary",
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースに、技能労務職員の県別の表は2013年の調査までしか無い"
  },
  "supplementalSources": [
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003133023",
        "cdTab": "540",
        "cdCat01": "10",
        "displayName": "地方公務員給与実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003133023"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "statsDataId": "0003131765",
        "cdTab": "540",
        "cdCat01": "10",
        "displayName": "地方公務員給与実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003131765"
      },
      "reason": "主出典の表に無い2008年を、同じ項目を同じ定義で載せた前の回の市区町村の表から補う",
      "entities": [
        "city"
      ]
    }
  ],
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
    "statsDataId": "0003133004",
    "cdTab": "540",
    "cdCat01": "10",
    "zeroAsMissing": true,
    "displayName": "地方公務員給与実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003133004"
  },
  "subtitle": "全技能労務職員",
  "groupKey": "local-public-employee-skilled-labor-average-base-salary"
};
