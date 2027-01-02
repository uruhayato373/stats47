import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const constructionDailyWageMachineOperator: MetricConfig = {
  "key": "construction-daily-wage-machine-operator",
  "title": "建設機械の運転工の日給",
  "unit": "円",
  "category": "laborwage",
  "description": "建設業で機械を運転する機械運転工の、きまって支給される現金給与額の1人1日あたりの平均。",
  "note": "建設業の事業所で屋外の仕事をする労働者を調べた標本調査の値。きまって支給される額なので、ボーナスは含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「屋外労働者職種別賃金調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450092",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "建設機械の運転工の日給の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450092",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000001257513",
        "table": "2_職種、都道府県別１日平均きまって支給する現金給与額、労働日数、労働時間数及び労働者数",
        "valueColumn": "機械運転工/Machineoperator/1人1/日平均/現金/給与額/Avg.daily/earnings/perday/円/Yen",
        "dataYear": "2000〜2004年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450092 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric construction-daily-wage-machine-operator --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric construction-daily-wage-machine-operator --src-dir /tmp/stats47-estat-files --write-local --out /tmp/construction-daily-wage-machine-operator.json"
      }
    },
    "displayName": "厚生労働省「屋外労働者職種別賃金調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450092"
  },
  "seriesEnd": {
    "lastYear": 2004,
    "reason": "e-Stat にあるこの調査の県別の表は2004年の回まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2000,
    "to": 2004
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "outdoor-worker-wage-survey",
  "isActive": false
};
