import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dayLaborPlacementPersonDays: MetricConfig = {
  "key": "day-labor-placement-person-days",
  "title": "日雇いで働いた延べ人数",
  "unit": "人日",
  "category": "laborwage",
  "description": "ハローワークの紹介などで1年度に日雇いで働いた人の延べ人数。",
  "note": "ハローワークが扱った分だけを、受け付けたハローワークの所在地で数えた値。多くの県は少数で、求人の延べ人数とは一致しない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「労働市場年報」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450221",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "日雇いで働いた延べ人数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450221",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031340309",
        "table": "長期時系列表_都道府県別日雇職業紹介状況",
        "valueColumn": "日雇職業紹介状況/就労延数/26年度計",
        "dataYear": "2014年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450221 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric day-labor-placement-person-days --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric day-labor-placement-person-days --src-dir /tmp/stats47-estat-files --write-local --out /tmp/day-labor-placement-person-days.json"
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
  "surveyId": "labor-market-annual",
  "isActive": false
};
