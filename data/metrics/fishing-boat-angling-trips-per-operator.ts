import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fishingBoatAnglingTripsPerOperator: MetricConfig = {
  "key": "fishing-boat-angling-trips-per-operator",
  "title": "遊漁船業者1業者当たりの出船回数",
  "unit": "隻・日",
  "category": "tourism",
  "description": "遊漁船業者が1年間に客を乗せて案内した船の延べ隻数を、業者の数で割った値。",
  "note": "海に面した39都道府県が対象で、回答の少ない佐賀県は業者の数だけが公表されている。1隻が1日案内すると1と数える。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「遊漁採捕量調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00502002",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "遊漁船業者1業者当たりの出船回数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00502002",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002951719",
        "table": "統計表_1_総括表",
        "valueColumn": "1総括表/1業者当たり年間案内隻数/漁獲量/隻・日",
        "dataYear": "2008年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00502002 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric fishing-boat-angling-trips-per-operator --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric fishing-boat-angling-trips-per-operator --src-dir /tmp/stats47-estat-files --write-local --out /tmp/fishing-boat-angling-trips-per-operator.json"
      }
    },
    "displayName": "農林水産省「遊漁採捕量調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00502002"
  },
  "seriesEnd": {
    "lastYear": 2008,
    "reason": "遊漁採捕量調査の県別の表は2008年の回だけが e-Stat にある"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2008,
    "to": 2008
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "recreational-fishing-catch-survey",
  "isActive": false
};
