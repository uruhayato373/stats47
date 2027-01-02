import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const monozukuriMeisterBuildingSheetMetalCount: MetricConfig = {
  "key": "monozukuri-meister-building-sheet-metal-count",
  "title": "ものづくりマイスターの人数",
  "subtitle": "建築板金",
  "unit": "人",
  "category": "laborwage",
  "description": "屋根や雨どいなどの金属の板を加工して取り付ける仕事の職種で「ものづくりマイスター」に認定された人の数。",
  "note": "2020年度末までの累計。表に値が無い県は順位に入れていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「ものづくりマイスター認定件数」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450632",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "ものづくりマイスターの人数（建築板金）の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450632",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000032076199",
        "table": "ものづくりマイスター認定件数一覧",
        "valueColumn": "建築板金",
        "dataYear": "2020年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00450632.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric monozukuri-meister-building-sheet-metal-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric monozukuri-meister-building-sheet-metal-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/monozukuri-meister-building-sheet-metal-count.json"
      }
    },
    "displayName": "厚生労働省「ものづくりマイスター認定件数」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450632"
  },
  "seriesEnd": {
    "lastYear": 2020,
    "reason": "この統計表は2020年度の回だけが e-Stat にある"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2020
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
  "surveyId": "monozukuri-meister-count",
  "isActive": false
};
