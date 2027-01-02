import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const debtRatioCurrentGenRevQuasiDebtExclInterestSubsidyPrincipalMunicipal: MetricConfig = {
  "key": "debt-ratio-current-gen-rev-quasi-debt-excl-interest-subsidy-principal-municipal",
  "title": "公債費に準ずる債務負担行為への支出",
  "subtitle": "市町村・当年度の一般財源等・利子補給の元金分を除く",
  "description": "地方財政状況調査の「公債費比率等の状況」に載る市町村ごとの値で、原表の項目は「当年度支出額・一般財源等・公債費に準ずる債務負担行為に係るもの・合計から当年度支出額・一般財源等・公債費に準ずる債務負担行為に係るもの・その他・利子補給等に係るもの・元金に係るものを控除した額(セ)」です。",
  "note": "各年度の当時の市町村の区域で集計した値です。合併した市町村は、合併の前後で値がつながりません。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003172963",
    "cdTab": "115400",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003172963"
  },
  "surveyId": "local-finance",
  "entities": [
    "city"
  ],
  "years": {
    "from": 1987,
    "to": 2009
  },
  "yearFormat": "fiscal",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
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
