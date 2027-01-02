import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const floodDamageAssetsAndInterruptionLoss: MetricConfig = {
  "key": "flood-damage-assets-and-interruption-loss",
  "title": "水害一般資産等被害額",
  "subtitle": "農作物を除く",
  "description": "水害で受けた家屋や家財、事業所の資産などの被害額と営業停止の損失額の合計。農作物の被害額は含まない。",
  "note": "1年間の洪水・内水・高潮・土砂災害などによる水害の合計。大きな水害があった年と無い年で順位が大きく変わる。被害額は当年の価格。",
  "unit": "千円",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003155664",
    "cdTab": "0130",
    "cdCat01": "2000",
    "displayName": "水害統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003155664"
  },
  "surveyId": "flood-statistics",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の県別の表が無い"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2006,
    "to": 2014
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "denominator": "none",
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
