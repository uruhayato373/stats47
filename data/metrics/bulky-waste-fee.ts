import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bulkyWasteFee: MetricConfig = {
  "key": "bulky-waste-fee",
  "title": "粗大ごみ処理手数料",
  "description": "全国物価統計調査で調べた、粗大ごみの処理手数料の県内の事業所の平均料金。",
  "note": "調査市町村の飲食店・サービス事業所を対象にした2007年11月の料金の平均。県庁所在市だけの値ではない。1県で集めた価格の数が少なく、順位は振れやすい。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003006562",
    "cdTab": "019",
    "cdCat01": "001",
    "cdCat02": "021",
    "displayName": "全国物価統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003006562"
  },
  "denominator": "none",
  "surveyId": "national-price-statistics-survey",
  "seriesEnd": {
    "lastYear": 2007,
    "reason": "全国物価統計調査は2007年の調査を最後に終わり、小売物価統計調査に統合された"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2007,
    "to": 2007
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
    "isCalculated": false
  },
  "isActive": true
};
