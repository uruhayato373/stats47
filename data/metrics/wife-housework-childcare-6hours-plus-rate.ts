import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const wifeHouseworkChildcare6hoursPlusRate: MetricConfig = {
  "key": "wife-housework-childcare-6hours-plus-rate",
  "title": "妻の家事・育児が1日6時間以上の世帯の割合",
  "description": "6歳未満の子がいる世帯のうち、妻のふだんの家事・育児時間が1日6時間以上の世帯の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。6歳未満の子がいる夫婦と子どもの世帯(親と同居を含む)が対象。時間は仕事のある日などの1日当たりの家事と育児の合計。育児をしていないと答えた妻も分母に含む。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008627",
    "cdTab": "003-2022",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "0",
    "cdCat05": "0",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "15",
        "16"
      ],
      "denominatorCodes": [
        "11",
        "12",
        "13",
        "14",
        "15",
        "16",
        "2"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008627"
  },
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
