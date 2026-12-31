import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const prefecturalSoloDisasterRiverDamageSiteCount: MetricConfig = {
  "key": "prefectural-solo-disaster-river-damage-site-count",
  "title": "国の補助なしで県が復旧する河川の被害箇所数",
  "description": "災害で壊れた河川のうち、都道府県が国の補助なしで復旧する箇所の数。",
  "note": "都道府県の分で、国の補助を受けずに単独の費用で行う災害復旧が対象。指定都市と市町村の分は含まない。",
  "unit": "か所",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003388014",
    "cdTab": "100",
    "cdCat01": "110",
    "cdCat03": "120",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "災害統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003388014"
  },
  "denominator": "none",
  "surveyId": "public-works-disaster-statistics",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2016
  },
  "yearFormat": "fiscal",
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
