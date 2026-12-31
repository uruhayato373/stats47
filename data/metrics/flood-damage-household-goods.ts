import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const floodDamageHouseholdGoods: MetricConfig = {
  "key": "flood-damage-household-goods",
  "title": "水害による家庭用品の被害額",
  "description": "水害で使えなくなった家具・電化製品などの家庭用品の被害額。",
  "note": "その年に起きた水害の被害額。大きな水害があった年と無い年で順位が大きく変わる。",
  "unit": "千円",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003153068",
    "cdCat01": "40",
    "displayName": "水害統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003153068"
  },
  "denominator": "none",
  "surveyId": "flood-statistics",
  "supplementalSources": [
    {
      "years": [
        2006,
        2007,
        2008,
        2009,
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003156881",
        "cdCat01": "40",
        "displayName": "水害統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003156881"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに、この内訳の2014年より後の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2014
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
