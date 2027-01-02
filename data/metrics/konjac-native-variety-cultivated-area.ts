import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const konjacNativeVarietyCultivatedArea: MetricConfig = {
  "key": "konjac-native-variety-cultivated-area",
  "title": "在来種のこんにゃくいもの栽培面積",
  "unit": "ha",
  "category": "agriculture",
  "description": "昔から地元で受け継がれてきた在来種のこんにゃくいもを育てる畑の面積。",
  "note": "県からの報告で集計した値で、栽培の無い県は順位に入らない。2007年は県の値の合計が全国の値と合わないため載せていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「特産農作物の生産実績調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500505",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "在来種のこんにゃくいもの栽培面積の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500505",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002224381",
        "table": "特産農作物の生産実績_4-2_こんにゃくいもの品種別、栽培方法別、年生別生産実績_品種別生産状況_在来種",
        "valueColumn": "栽培面積(ha)/(ha)",
        "dataYear": "2002〜2006年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500505 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric konjac-native-variety-cultivated-area --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric konjac-native-variety-cultivated-area --src-dir /tmp/stats47-estat-files --write-local --out /tmp/konjac-native-variety-cultivated-area.json"
      }
    },
    "displayName": "農林水産省「特産農作物の生産実績調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500505"
  },
  "seriesEnd": {
    "lastYear": 2006,
    "reason": "特産農作物の生産実績の県別の表は2007年産の回が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2002,
    "to": 2006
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
  "surveyId": "specialty-crop-production-survey",
  "isActive": false
};
