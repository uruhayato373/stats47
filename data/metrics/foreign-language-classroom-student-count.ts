import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignLanguageClassroomStudentCount: MetricConfig = {
  "key": "foreign-language-classroom-student-count",
  "title": "外国語会話教室の受講生数",
  "subtitle": "特定サービス産業実態調査",
  "unit": "人",
  "category": "educationsports",
  "description": "県内にある外国語会話の教室に通う受講生の数。",
  "note": "教室のある県で数えた値。経済センサスなど、ほかの調査の値とは調べる範囲が違うので比べられない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "経済産業省「特定サービス産業実態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550040",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "外国語会話教室の受講生数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00550040",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002229285",
        "table": "27 外国語会話教室_3_統計表データ",
        "valueColumn": "外国語会話教室/【目次へ戻る】/受講生数/(人)",
        "dataYear": "2005年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00550040 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric foreign-language-classroom-student-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric foreign-language-classroom-student-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/foreign-language-classroom-student-count.json"
      }
    },
    "displayName": "経済産業省「特定サービス産業実態調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550040"
  },
  "seriesEnd": {
    "lastYear": 2005,
    "reason": "この業種の県別の表は、e-Stat では2005年の調査が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2005,
    "to": 2005
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "specified-service-industries-survey",
  "isActive": false
};
