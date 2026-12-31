import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const productInnovationEnterpriseShare: MetricConfig = {
  "key": "product-innovation-enterprise-share",
  "title": "新しい製品・サービスを出した企業の割合",
  "description": "常用雇用者10人以上の企業のうち、2012〜2014年度の3年間に、新しいか大きく改良した製品やサービスを市場に出した企業の割合。",
  "note": "企業は本社のある都道府県に分けている。回答をもとにした推計値なので、小さな差には意味がない。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003350461",
    "cdTab": "110",
    "cdCat01": "200",
    "displayName": "全国イノベーション調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003350461"
  },
  "denominator": "none",
  "surveyId": "national-innovation-survey",
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat のデータベースに、2015年より後の全国イノベーション調査の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2015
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
