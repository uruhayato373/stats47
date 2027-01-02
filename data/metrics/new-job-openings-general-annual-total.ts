import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const newJobOpeningsGeneralAnnualTotal: MetricConfig = {
  "key": "new-job-openings-general-annual-total",
  "title": "新規求人数（一般）",
  "subtitle": "年度計",
  "unit": "人",
  "category": "laborwage",
  "description": "ハローワークが1年度に新しく受け付けた、パートタイムを除く求人の数。",
  "note": "ハローワークが扱った分だけを、受け付けたハローワークの所在地で数えた値。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「労働市場年報」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450221",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "新規求人数（一般）の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450221",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031340306",
        "table": "長期時系列表_都道府県別一般職業紹介状況",
        "valueColumn": "一般職業紹介状況/26年度計/3月",
        "dataYear": "2014年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450221 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric new-job-openings-general-annual-total --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric new-job-openings-general-annual-total --src-dir /tmp/stats47-estat-files --write-local --out /tmp/new-job-openings-general-annual-total.json"
      }
    },
    "displayName": "厚生労働省「労働市場年報」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450221"
  },
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat の表計算ファイルに置かれている県別の年報は2014年度分だけ"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2014
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "labor-market-annual",
  "isActive": false
};
