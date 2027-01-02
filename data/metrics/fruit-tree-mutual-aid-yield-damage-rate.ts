import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fruitTreeMutualAidYieldDamageRate: MetricConfig = {
  "key": "fruit-tree-mutual-aid-yield-damage-rate",
  "title": "果樹共済に加入する園地で減った収穫量の割合",
  "unit": "％",
  "category": "agriculture",
  "description": "果樹の収穫共済に加入した園地の基準になる収穫量に対する、共済金の対象になった園地で減った収穫量の割合。",
  "note": "うんしゅうみかん、りんご、ぶどう、なしなど共済の対象の果樹の合計。果樹共済の収穫共済（果実の収穫量の減少に共済金を支払う農業の公的な保険）の集計。産年（収穫の年）ごとの値。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「果樹共済統計表」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500606",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "果樹共済に加入する園地で減った収穫量の割合の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500606",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000030149399",
        "table": "都道府県別統計表_1-2_収穫共済 被害・支払_都道府県合計",
        "valueColumn": "被害率/収量/延/(7)/(3)",
        "dataYear": "2003〜2012年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500606.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric fruit-tree-mutual-aid-yield-damage-rate --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric fruit-tree-mutual-aid-yield-damage-rate --src-dir /tmp/stats47-estat-files --write-local --out /tmp/fruit-tree-mutual-aid-yield-damage-rate.json"
      }
    },
    "displayName": "農林水産省「果樹共済統計表」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500606"
  },
  "seriesEnd": {
    "lastYear": 2012,
    "reason": "都道府県別の合計を載せた表計算ファイルは2012年産の統計表が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2003,
    "to": 2012
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "fruit-tree-mutual-aid-statistics",
  "isActive": false
};
