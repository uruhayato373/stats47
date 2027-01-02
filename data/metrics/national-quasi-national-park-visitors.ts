import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalQuasiNationalParkVisitors: MetricConfig = {
  "key": "national-quasi-national-park-visitors",
  "title": "国立公園と国定公園の年間利用者数",
  "unit": "千人",
  "category": "tourism",
  "description": "県内にある国立公園と国定公園を1年間に訪れた人の数の合計。",
  "note": "2つ以上の県にまたがる公園は、県ごとの区域で数えた値を足している。同じ人が何回も訪れると、その回数だけ数える。都道府県立自然公園は含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "環境省「自然公園等利用者数調」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00650103",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "国立公園と国定公園の年間利用者数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00650103",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031725929",
        "table": "4_国立公園利用者数（公園、都道府県別）",
        "valueColumn": "合計",
        "dataYear": "2007〜2016年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00650103 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric national-quasi-national-park-visitors --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric national-quasi-national-park-visitors --src-dir /tmp/stats47-estat-files --write-local --out /tmp/national-quasi-national-park-visitors.json"
      }
    },
    "displayName": "環境省「自然公園等利用者数調」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00650103"
  },
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "県別の表が e-Stat にあるのは2016年の回まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2007, 2008, 2009, 2012, 2013, 2014, 2016]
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
  "surveyId": "nature-park-visitor-survey",
  "isActive": false
};
