import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mobilePhoneIncludingSmartphoneIndividualOwnershipRate: MetricConfig = {
  "key": "mobile-phone-including-smartphone-individual-ownership-rate",
  "title": "携帯電話かスマートフォンを持つ人の割合",
  "description": "通信利用動向調査で、携帯電話かスマートフォンを持っていると答えた人の割合。",
  "note": "標本調査。2016年の県ごとの回答は501〜1510人で、差の小さい順位は入れ替わりうる。対象は世帯主が20歳以上の世帯にいる6歳以上。携帯電話にはPHSを含む。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003247353",
    "cdTab": "00100",
    "cdCat01": "150",
    "areaAxis": {
      "axis": "cat04",
      "scheme": "name"
    },
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003247353"
  },
  "denominator": "none",
  "surveyId": "communications-usage-trend-survey",
  "supplementalSources": [
    {
      "years": [
        2013,
        2014,
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003162446",
        "cdTab": "00100",
        "cdCat01": "150",
        "areaAxis": {
          "axis": "cat04",
          "scheme": "name"
        },
        "displayName": "通信利用動向調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003162446"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2016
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
