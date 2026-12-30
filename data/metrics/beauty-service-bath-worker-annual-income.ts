import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const beautyServiceBathWorkerAnnualIncome: MetricConfig = {
  "key": "beauty-service-bath-worker-annual-income",
  "title": "エステ・ネイル・浴場の従業者の平均年収",
  "description": "賃金構造基本統計調査の一般労働者・男女計の美容サービス・浴場従事者（美容師を除く）について、6月のきまって支給する現金給与額を12倍し、前年1年間の賞与その他特別給与額を加えた推計年収。",
  "note": "日本標準職業分類（2009年設定）の説明では、エステティシャン、ネイリスト、着付師や、浴場・温泉・サウナの従事者が入る。美容師は別の職種。額は税・社会保険料等の控除前で、6月の月例給与を年換算した標本平均のため、個人の実年収を示すものではない。賃金構造基本統計調査は5人以上の民営事業所と10人以上の公営事業所から選んだ標本の調査で、この値は標本から推計した労働者の平均である。推計の労働者数はその職種で働く人全体より少ないことがあり、職種と県によっては数十人にとどまる。推計の労働者数は表の下に示し、推計が10人未満の県・年は順位から外して参考値として示す。",
  "unit": "万円",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003445758",
    "valueScale": 0.1,
    "cdCat01": "01",
    "cdCat02": "1383",
    "tabCombination": [
      {
        "cdTab": "08,40",
        "factor": 12
      },
      {
        "cdTab": "12,44",
        "factor": 1
      }
    ],
    "sampleCount": {
      "cdTab": "13,45",
      "factor": 10,
      "minimum": 10
    },
    "displayName": "賃金構造基本統計調査",
    "url": "https://www.mhlw.go.jp/toukei/itiran/roudou/chingin/kouzou/"
  },
  "denominator": "none",
  "surveyId": "wage-structure-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2023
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
