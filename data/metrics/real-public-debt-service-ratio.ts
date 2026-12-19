import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const realPublicDebtServiceRatio: MetricConfig = {
  "key": "real-public-debt-service-ratio",
  "title": "実質公債費比率",
  "subtitle": "都道府県財政",
  "description": "一般会計等が負担する元利償還金と、公営企業債の償還金への繰出金など準元利償還金を含む実質的な公債費相当額が、標準財政規模を基本とした額に占める割合の過去3年間平均。",
  "note": "分子から特定財源と基準財政需要額算入額を、分母の標準財政規模からも元利償還金等に係る基準財政需要額算入額を控除して算定する。単年度の公債費割合ではない。",
  "unit": "％",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010104",
    "cdCat01": "D2111",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [2023, 2024],
      "source": {
        "kind": "retained-published",
        "ingest": "local-finance-years",
        "displayName": "総務省「都道府県決算カード」",
        "url": "https://www.soumu.go.jp/iken/zaisei/card.html",
      },
      "reason": "社会・人口統計体系の都道府県の財政指標は2022年度まで。2023・2024年度は総務省の都道府県決算カードから local-finance-years の取り込みが作り、2020〜2022年度の公開中の値と、2023・2024年度の健全化判断比率の基礎数値との一致を確かめる",
    },
  ],
  "years": {
    "from": 2008,
    "to": 2024,
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
