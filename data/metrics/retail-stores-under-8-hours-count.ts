import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const retailStoresUnder8HoursCount: MetricConfig = {
  "key": "retail-stores-under-8-hours-count",
  "title": "営業時間が8時間未満の小売店の数",
  "unit": "店舗",
  "category": "commercial",
  "description": "1日の営業時間が8時間に満たない小売店の数。",
  "note": "商業統計調査の2004年の値。個人の店と会社の店の両方を含む。営業時間が分からない店は数に含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "経済産業省「商業統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550020",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "営業時間が8時間未満の小売店の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00550020",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002266908",
        "table": "統計表_11_第2巻 産業編（都道府県表）",
        "valueColumn": "8時間未満/Under8hours/事業所数/Numberofestablishments/m2",
        "dataYear": "2004年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00550020.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric retail-stores-under-8-hours-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric retail-stores-under-8-hours-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/retail-stores-under-8-hours-count.json"
      }
    },
    "displayName": "経済産業省「商業統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550020"
  },
  "seriesEnd": {
    "lastYear": 2004,
    "reason": "2004年の商業統計調査の結果表から作った。同じ区分の県別の値を表計算ファイルで取得できたのは、この回だけである"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2004,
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
  "surveyId": "commercial-statistics",
  "isActive": false
};
