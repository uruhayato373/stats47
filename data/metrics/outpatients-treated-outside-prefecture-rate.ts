import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const outpatientsTreatedOutsidePrefectureRate: MetricConfig = {
  "key": "outpatients-treated-outside-prefecture-rate",
  "title": "県外の病院や診療所に通っている患者の割合",
  "subtitle": "住んでいる県でみた値",
  "description": "その県に住む外来患者のうち、県外の医療施設で診療を受けた人の割合。",
  "note": "2023年10月の調査日1日の推計患者数から計算。人数は千人単位で丸めた値なので、患者の少ない県ほど割合の丸めの誤差が大きい。県境に近い地域や、大きな病院のある県の隣で高くなりやすい。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004025792",
    "cdCat01": "1",
    "cdCat04": "2",
    "cdTab": "18",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "3"
      ],
      "denominatorCodes": [
        "1"
      ]
    },
    "areaAxis": {
      "axis": "cat02",
      "scheme": "seq-pref"
    },
    "displayName": "患者調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004025792"
  },
  "denominator": "none",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2023
  },
  "yearFormat": "calendar",
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": { "conversionFactor": 1, "decimalPlaces": 1 },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
