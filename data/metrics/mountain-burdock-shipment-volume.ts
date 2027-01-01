import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mountainBurdockShipmentVolume: MetricConfig = {
  "key": "mountain-burdock-shipment-volume",
  "title": "山ごぼうの出荷量",
  "description": "1年間に出荷した山ごぼうの量。",
  "note": "値のある県だけの値。値が無い県は、作っていないか公表されていない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003321016",
    "cdCat01": "003",
    "cdCat02": "003",
    "cdCat03": "350",
    "displayName": "地域特産野菜生産状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003321016"
  },
  "denominator": "none",
  "surveyId": "regional-vegetable-production-survey",
  "supplementalSources": [
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003366127",
        "cdCat01": "003",
        "cdCat02": "003",
        "cdCat03": "350",
        "displayName": "地域特産野菜生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003366127"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003366212",
        "cdCat01": "003",
        "cdCat02": "003",
        "cdCat03": "360",
        "displayName": "地域特産野菜生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003366212"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2012,
      2014,
      2016
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "次の調査からは、県別の値がある県が5県に満たない"
  }
};
