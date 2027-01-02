import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const floweringNabanaPlantedAreaTopMunicipalityShare: MetricConfig = {
  "key": "flowering-nabana-planted-area-top-municipality-share",
  "title": "花を食べるなばなの作付面積に占める上位市町村の割合",
  "subtitle": "県内1位の市町村",
  "description": "地域特産野菜生産状況調査で、県内の花を食べるなばなの作付面積のうち、作付面積が最も多い市町村が占める割合。",
  "note": "市町村の名前は県ごとに違う。県内の割合であり、作付面積の大きさは表さない。市町村の割合が公表された県だけが順位に入る（年により28〜36県）。同じ割合の市町村が複数ある県は、1市町村分の割合を載せ、次の順位が空くことがある（合計を載せた県もある）。2018年は、同じ割合の市町村が複数ある県の一部で、それらを合わせた割合を載せている。2012年の表は割合の基準を書いていないが、2014年以降の作付面積の割合とつながるため同じ扱いにしている。",
  "unit": "%",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001874449",
    "cdCat02": "002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "地域特産野菜生産状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001874449"
  },
  "surveyId": "regional-vegetable-production-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2012,
      2014,
      2016,
      2018
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003321044",
        "cdCat01": "002",
        "displayName": "地域特産野菜生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003321044"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003366155",
        "cdCat01": "002",
        "displayName": "地域特産野菜生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003366155"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003366240",
        "cdCat01": "002",
        "displayName": "地域特産野菜生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003366240"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う"
    }
  ],
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "type": "series",
        "metric": "flowering-nabana-planted-area-second-municipality-share",
        "label": "2位の市町村"
      },
      {
        "type": "series",
        "metric": "flowering-nabana-planted-area-third-municipality-share",
        "label": "3位の市町村"
      }
    ]
  },
  "denominator": "none",
  "isActive": true
};
