import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const amusementThemeParkVisitorCountSurvey: MetricConfig = {
  "key": "amusement-theme-park-visitor-count-survey",
  "title": "遊園地・テーマパークの年間入場者数",
  "subtitle": "特定サービス産業実態調査",
  "unit": "人",
  "category": "tourism",
  "description": "県内の遊園地とテーマパークに1年間に入場した人の延べ数。",
  "note": "事業所のある県で数えた値。事業所が少ない県は数字が伏せられ、値が無いことがある。経済センサスなど、ほかの調査の値とは調べる範囲が違うので比べられない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "経済産業省「特定サービス産業実態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550040",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "遊園地・テーマパークの年間入場者数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00550040",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002229318",
        "table": "18 遊園地・テーマパーク_2_データ",
        "valueColumn": "年間延べ入場者数/従業者数/(人)",
        "dataYear": "2001〜2004年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00550040 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric amusement-theme-park-visitor-count-survey --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric amusement-theme-park-visitor-count-survey --src-dir /tmp/stats47-estat-files --write-local --out /tmp/amusement-theme-park-visitor-count-survey.json"
      }
    },
    "displayName": "経済産業省「特定サービス産業実態調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550040"
  },
  "seriesEnd": {
    "lastYear": 2004,
    "reason": "この業種の県別の表は、e-Stat では2004年の調査が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2001, 2004]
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
