import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const clinicCancerSurgeryProviderCountLiver: MetricConfig = {
  "key": "clinic-cancer-surgery-provider-count-liver",
  "title": "がんの手術をした診療所の数",
  "subtitle": "肝臓がん",
  "description": "肝臓がんの手術を行った一般診療所の数。",
  "note": "一般診療所の所在地で数える。3年に1度の詳しい調査の値。調査の年の9月の1か月間。該当が無い県は値が出ない。",
  "unit": "施設",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003078552",
    "cdTab": "10",
    "cdCat01": "12",
    "cdCat02": "1,23,30,40,48,57,62,70,80,86,97,108,118,132,144,152,157,162,167,172,183,189,198,211,216,224,231,240,251,257,265,269,277,283,291,300,307,313,320,325,339,345,354,366,373,381,391",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003078552"
  },
  "surveyId": "medical-facility-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2011
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
