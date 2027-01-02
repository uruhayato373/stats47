import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const governorOfficeInfoByWebAndSocialMedia: MetricConfig = {
  "key": "governor-office-info-by-web-and-social-media",
  "title": "知事の部局の情報提供の実施状況",
  "subtitle": "ホームページ・メールマガジン・SNS",
  "description": "社会教育調査で、都道府県の知事の部局が「情報ネットワーク（ホームページ、メールマガジン、ソーシャルメディア）」の方法で情報を提供したかを、実施は1、未実施は0で示した値です。",
  "note": "2014年度の調査の項目です。2010年度までの項目「情報システムネットワーク」とは名前と範囲の書き方が違うため、分けています。値は実施が1、未実施が0で、多くの都道府県が同じ順位になります。調査の前年度1年間の実績で、複数回答の調査です。教育委員会は含みません。",
  "unit": "団体",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003223460",
    "cdCat01": "205",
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
