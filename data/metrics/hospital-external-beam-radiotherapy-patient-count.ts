import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hospitalExternalBeamRadiotherapyPatientCount: MetricConfig = {
  "key": "hospital-external-beam-radiotherapy-patient-count",
  "title": "病院で放射線治療（体の外から当てる治療）を受けた患者数",
  "description": "病院で体外照射の放射線治療を受けた患者の数。",
  "note": "病院の所在地で数える。9月の1か月間の患者数。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004024874",
    "cdTab": "53",
    "cdCat01": "12",
    "cdCat03": "1",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004024874"
  },
  "denominator": "none",
  "surveyId": "medical-facility-survey",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004002037",
        "cdTab": "53",
        "cdCat01": "12",
        "cdCat03": "1",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004002037"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003300573",
        "cdTab": "53",
        "cdCat01": "12",
        "cdCat03": "1",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003300573"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2017,
      2020,
      2023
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
