import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const greenhouseInsuranceCropPayout: MetricConfig = {
  "key": "greenhouse-insurance-crop-payout",
  "title": "園芸施設内の農作物の支払共済金",
  "description": "園芸施設共済で、施設の中の農作物の被害に支払われた共済金。",
  "note": "施設内農作物まで補償に含めて加入した分だけ。",
  "unit": "百万円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003369040",
    "valueScale": 0.000001,
    "cdTab": "0760",
    "cdCat01": "120",
    "cdCat02": "100",
    "displayName": "園芸施設共済統計表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003369040"
  },
  "denominator": "none",
  "surveyId": "greenhouse-mutual-aid-statistics",
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースの時系列の表に、より後の年度の県別の値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "農林水産省「園芸施設共済統計表」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500608",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
  ],
  "years": {
    "from": 2003,
    "to": 2017
  },
  "yearFormat": "fiscal",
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
  "isActive": true
};
