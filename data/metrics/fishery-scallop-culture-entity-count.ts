import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryScallopCultureEntityCount: MetricConfig = {
  "key": "fishery-scallop-culture-entity-count",
  "title": "ほたて貝の養殖を営む経営体数",
  "unit": "経営体",
  "category": "agriculture",
  "description": "海でほたて貝の養殖を営む漁業経営体の数。",
  "note": "海に面した39都道府県が対象の2001年の漁業構造動態調査の値。ほかの養殖や漁業と兼ねている経営体も数えている。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「漁業構造動態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500213",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "ほたて貝の養殖を営む経営体数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500213",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000007291751",
        "table": "漁業経営体(都道府県編)_5-2_都道府県別統計表_営んだ漁業種類別漁業経営体数_北洋はえ縄･刺網～海面養殖(2-1)",
        "valueColumn": "(6)営んだ漁業種類別漁業経営体数(つづき)/海面養殖/ほたてがい/漁業/養殖",
        "dataYear": "2001年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500213.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric fishery-scallop-culture-entity-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric fishery-scallop-culture-entity-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/fishery-scallop-culture-entity-count.json"
      }
    },
    "displayName": "農林水産省「漁業構造動態調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500213"
  },
  "seriesEnd": {
    "lastYear": 2001,
    "reason": "この品目の経営体数を載せた漁業構造動態調査の表計算ファイルは2001年の結果だけ"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2001,
    "to": 2001
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "fishery-structure-dynamics-survey",
  "isActive": false
};
