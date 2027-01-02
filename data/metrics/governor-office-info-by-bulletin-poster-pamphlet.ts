import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const governorOfficeInfoByBulletinPosterPamphlet: MetricConfig = {
  "key": "governor-office-info-by-bulletin-poster-pamphlet",
  "title": "知事の部局の情報提供の実施状況",
  "subtitle": "機関紙・ポスター・パンフレットなど",
  "description": "社会教育調査で、都道府県の知事の部局が「機関紙、ポスター、パンフレット等」の方法で情報を提供したかを、実施は1、未実施は0で示した値です。",
  "note": "2014年度の調査の項目です。2010年度までの項目「機関誌（パンフレット等）」にはポスターの記載が無いため、分けています。値は実施が1、未実施が0で、多くの都道府県が同じ順位になります。調査の前年度1年間の実績で、複数回答の調査です。教育委員会は含みません。",
  "unit": "団体",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003223460",
    "cdCat01": "225",
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003223460",
    "cdTab": "040"
  },
  "surveyId": "social-education-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2014
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに、2014年度より後の首長部局の情報提供方法の表が無い"
  },
  "denominator": "none",
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
