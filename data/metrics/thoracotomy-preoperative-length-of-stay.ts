import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const thoracotomyPreoperativeLengthOfStay: MetricConfig = {
  "key": "thoracotomy-preoperative-length-of-stay",
  "title": "開胸手術の手術前の平均在院日数",
  "description": "開胸手術を受けて退院した患者が、入院してから手術を受けるまでの平均日数。",
  "note": "病院の所在地で集計。9月に退院した患者の抽出調査で、件数の少ない県は値の振れが大きい。調査の年ごとに県の順位が大きく入れ替わる項目で、小さな差に意味は無い。2008年は全国の値が11.4日で、2011年 (6.1日) より大幅に長い。",
  "unit": "日",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003128680",
    "cdTab": "13",
    "cdCat01": "3",
    "cdCat02": "1",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "displayName": "患者調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003128680"
  },
  "denominator": "none",
  "surveyId": "patient-survey",
  "supplementalSources": [
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003070669",
        "cdTab": "13",
        "cdCat03": "3",
        "cdCat02": "1",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003070669"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [2008],
      "source": {
        "kind": "estat",
        "statsDataId": "0003027946",
        "cdTab": "13",
        "cdCat02": "1",
        "cdCat03": "3",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003027946"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の手術の種類別の県の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {"years": [2008, 2011, 2014]},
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
