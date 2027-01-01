import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const continuousEmploymentYearsRegular: MetricConfig = {
  "key": "continuous-employment-years-regular",
  "title": "正社員が今の勤め先で働いている平均年数",
  "description": "正規の職員・従業員が現在の勤め先で働き始めてから調査時点までの期間の平均 (平均継続就業期間)。",
  "note": "調査年の10月1日現在の就業構造基本調査 (標本調査) の推計値。途中で勤務地や職種が変わっても、同じ勤め先なら通算する。公務員などの正規の職員も含む。",
  "unit": "年",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008480",
    "cdTab": "004-2022",
    "cdCat01": "0",
    "cdCat02": "321",
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008480"
  },
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003222811",
        "cdTab": "004-2017",
        "cdCat02": "32",
        "cdCat01": "0",
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222811"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086532",
        "cdCat02": "070",
        "cdCat01": "000",
        "cdTab": "003",
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086532"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2002
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141737",
        "cdCat02": "001",
        "cdCat01": "000",
        "cdCat03": "000",
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141737"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2002,
      2012,
      2017,
      2022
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
  "isActive": true,
};
