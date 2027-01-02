import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const theaterOwnPlayPerformanceDays: MetricConfig = {
  "key": "theater-own-play-performance-days",
  "title": "劇場が自ら行う演劇公演の日数",
  "subtitle": "特定サービス産業実態調査",
  "unit": "日",
  "category": "educationsports",
  "description": "県内の劇場と貸しホールが、自ら主催するなどして演劇の公演に使った日数の合計。",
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
      "description": "劇場が自ら行う演劇公演の日数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00550040",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002229324",
        "table": "24 劇場（貸しホールを含む。）_2_データ",
        "valueColumn": "施設の年間使用日数/自主公演、提携公演/演劇用/使用日数",
        "dataYear": "2001〜2004年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00550040 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric theater-own-play-performance-days --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric theater-own-play-performance-days --src-dir /tmp/stats47-estat-files --write-local --out /tmp/theater-own-play-performance-days.json"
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
  "surveyId": "specified-service-industries-survey",
  "isActive": false
};
