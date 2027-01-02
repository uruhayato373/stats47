import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const extraordinaryFiscalBondLimitMunicipal: MetricConfig = {
  "key": "extraordinary-fiscal-bond-limit-municipal",
  "title": "臨時財政対策債発行可能額",
  "subtitle": "市町村・普通交付税の算定に使う額",
  "description": "地方財政状況調査の「団体の概況」に載る市町村ごとの値で、原表の項目は「標準財政規模・臨時財政対策債発行可能額」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172920",
    "cdTab": "100600",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172920"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 2001,
    "to": 2018
  },
  "yearFormat": "fiscal",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "supplementalSources": [
    {
      "years": [
        2001,
        2002,
        2003,
        2004,
        2005,
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003172963",
        "cdTab": "114500",
        "displayName": "地方財政状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003172963"
      },
      "reason": "団体の概況の表で値があるのは2007年度から。2001〜2006年度は公債費比率等の状況の表の同じ項目 (2007〜2009年度は全市町村で値が一致する)"
    }
  ],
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
