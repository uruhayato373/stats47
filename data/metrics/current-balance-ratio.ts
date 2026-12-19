import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const currentBalanceRatio: MetricConfig = {
  "key": "current-balance-ratio",
  "title": "経常収支比率",
  "subtitle": "都道府県財政",
  "description": "人件費、扶助費、公債費など毎年度経常的に支出する経費に充てた一般財源を、経常一般財源と減収補てん債特例分・猶予特例債・臨時財政対策債の合計で割った割合。",
  "note": "経常的な収入が経常的な経費にどれだけ充てられているかを示し、比率が高いほど財政構造の硬直化が進んでいることを表す。",
  "unit": "％",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010104",
    "cdCat01": "D2103",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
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
    "from": 1975,
    "to": 2024,
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateRdBu",
    "colorSchemeType": "diverging",
    "divergingMidpoint": "custom",
    "divergingMidpointValue": 100,
    "isReversed": false,
    "isSymmetrized": false,
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};
