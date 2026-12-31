import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mobilePhoneIncludingSmartphoneHouseholdOwnershipRate: MetricConfig = {
  "key": "mobile-phone-including-smartphone-household-ownership-rate",
  "title": "携帯電話かスマートフォンを持つ世帯の割合",
  "description": "通信利用動向調査で、携帯電話（PHS、スマートフォンを含む）を持つ人がいる世帯の割合。",
  "note": "標本調査。2016年の県ごとの回答は222〜473世帯で、差の小さい順位は入れ替わりうる。対象は世帯主が20歳以上の世帯。2011・2012年は携帯情報端末（PDA）も含む区分。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003161355",
    "cdTab": "00100",
    "cdCat01": "150",
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003161355"
  },
  "denominator": "none",
  "surveyId": "communications-usage-trend-survey",
  "supplementalSources": [
    {
      "years": [
        2011,
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003161355",
        "cdTab": "00100",
        "cdCat01": "130",
        "displayName": "通信利用動向調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003161355"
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
    "from": 2011,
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
