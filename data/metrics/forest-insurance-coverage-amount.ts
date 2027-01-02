import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const forestInsuranceCoverageAmount: MetricConfig = {
  "key": "forest-insurance-coverage-amount",
  "title": "森林保険の補償額",
  "unit": "百万円",
  "category": "agriculture",
  "description": "森林国営保険で、年度末に有効な契約の責任保険金額の合計。",
  "note": "国が運営していた森林国営保険に入った分だけで、県内の森林全体ではない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「森林国営保険事業統計書」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00501006",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "森林保険の補償額の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00501006",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031359736",
        "table": "事業統計表 平成26年度都道府県別森林国営保険契約状況_3_契約保有高",
        "valueColumn": "平成26年度末契約保有高/責任保険金額(円)",
        "dataYear": "2003〜2014年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00501006 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric forest-insurance-coverage-amount --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric forest-insurance-coverage-amount --src-dir /tmp/stats47-estat-files --write-local --out /tmp/forest-insurance-coverage-amount.json"
      }
    },
    "displayName": "農林水産省「森林国営保険事業統計書」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00501006"
  },
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "この事業統計書の統計表は2014年度 (平成26年度) の版を最後に e-Stat に無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2003,
    "to": 2014
  },
  "yearFormat": "fiscal",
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
  "surveyId": "national-forest-insurance-statistics",
  "isActive": false
};
