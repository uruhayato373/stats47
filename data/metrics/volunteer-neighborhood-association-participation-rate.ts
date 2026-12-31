import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const volunteerNeighborhoodAssociationParticipationRate: MetricConfig = {
  "key": "volunteer-neighborhood-association-participation-rate",
  "title": "町内会などを通じてボランティアをする人の割合",
  "subtitle": "10歳以上",
  "description": "10歳以上の人のうち、過去1年間に町内会など地域社会とのつながりの強い組織に加入してボランティア活動をした人の割合。",
  "note": "標本調査。1人が複数の形態で活動することがあるため、形態ごとの割合を足しても全体の割合にはならない。2021年の値は新型コロナウイルス感染症の流行期間を含む。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003455937",
    "cdTab": "202110A09B08",
    "cdCat01": "0",
    "cdCat02": "99000",
    "cdCat03": "13",
    "cdCat04": "00",
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003455937"
  },
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003188616",
        "cdCat01": "0",
        "cdCat03": "0",
        "cdCat04": "13",
        "cdCat05": "H0900",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003188616"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065362",
        "cdCat01": "015",
        "cdCat02": "005",
        "cdCat03": "001",
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065362"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2011,
      2016,
      2021
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
