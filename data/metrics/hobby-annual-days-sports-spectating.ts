import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hobbyAnnualDaysSportsSpectating: MetricConfig = {
  "key": "hobby-annual-days-sports-spectating",
  "title": "スポーツ観戦に行く人の観戦の年間日数",
  "description": "スポーツを会場で観戦した人が、1年間にその活動をした平均の日数。",
  "note": "過去1年間にその活動をした人だけの平均。活動した人の割合（行動者率）とは別の値。行動した人が少ない活動は県ごとの誤差が大きい。2021年調査は新型コロナウイルス感染症の流行期間を含む。",
  "unit": "日",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003456575",
    "cdCat01": "0",
    "cdCat02": "99000",
    "cdCat03": "01",
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003456575"
  },
  "supplementalSources": [
    {
      "years": [
        1996
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000091299",
        "cdCat01": "000",
        "cdCat02": "003",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000091299"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000092168",
        "cdCat01": "000",
        "cdCat02": "003",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000092168"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000093567",
        "cdCat01": "001",
        "cdCat02": "001",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000093567"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065344",
        "cdCat02": "001",
        "cdCat01": "073",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065344"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003188539",
        "cdCat01": "0",
        "cdCat03": "0",
        "cdCat04": "H1301",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会生活基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003188539"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1996,
      2001,
      2006,
      2011,
      2016,
      2021
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
