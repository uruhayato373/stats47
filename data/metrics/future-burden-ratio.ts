import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const futureBurdenRatio: MetricConfig = {
  "key": "future-burden-ratio",
  "title": "将来負担比率",
  "subtitle": "都道府県財政",
  "description": "公営企業、地方公社、損失補償を行う出資法人等を含め、一般会計等が将来負担すべき実質的な負債が、標準財政規模を基本とした額に占める割合。",
  "note": "将来負担額から財政調整基金などの充当可能財源等を控除し、分母の標準財政規模からも元利償還金等に係る基準財政需要額算入額を控除して算定する。",
  "unit": "％",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010104",
    "cdCat01": "D2112",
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
    "from": 2011,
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
