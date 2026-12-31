import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hobbyAnnualDaysVideoGames: MetricConfig = {
  "key": "hobby-annual-days-video-games",
  "title": "ゲームをする人のゲームの年間日数",
  "description": "スマートフォンや家庭用ゲーム機などでゲームをした人が、1年間にその活動をした平均の日数。",
  "note": "過去1年間にその活動をした人だけの平均。活動した人の割合（行動者率）とは別の値。行動した人が少ない活動は県ごとの誤差が大きい。2021年調査は新型コロナウイルス感染症の流行期間を含む。",
  "unit": "日",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003456575",
    "cdCat01": "0",
    "cdCat02": "99000",
    "cdCat03": "32",
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003456575"
  },
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2021,
    "to": 2021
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
