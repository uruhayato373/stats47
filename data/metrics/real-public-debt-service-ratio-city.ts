import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const realPublicDebtServiceRatioCity: MetricConfig = {
  "key": "real-public-debt-service-ratio-city",
  "title": "実質公債費比率（市町村財政）",
  "subtitle": "市町村分",
  "unit": "％",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0000020204",
    "cdCat01": "D2211",
    "displayName": "社会・人口統計体系（市区町村データ・廃置分合処理済）",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "city",
  ],
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "supplementalSources": [
    {
      "years": [2023, 2024],
      "source": {
        "kind": "retained-published",
        "ingest": "local-finance-years",
        "displayName": "総務省「市町村決算カード」",
        "url": "https://www.soumu.go.jp/iken/zaisei/card.html",
      },
      "reason": "社会・人口統計体系の市区町村の財政指標は2022年度まで。2023・2024年度は総務省の市町村決算カードから local-finance-years の取り込みが作り、2022年度で全団体の値が一致することを毎回確かめる",
    },
  ],
  "years": {
    "from": 2008,
    "to": 2024,
  },
  "yearFormat": "fiscal",
  "isActive": true,
};
