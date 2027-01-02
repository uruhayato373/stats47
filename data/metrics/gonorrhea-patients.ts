import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const gonorrheaPatients: MetricConfig = {
  "key": "gonorrhea-patients",
  "title": "淋病の患者数",
  "unit": "人",
  "category": "socialsecurity",
  "description": "1年間に性病予防法により届け出られた淋病の患者の数。",
  "note": "性病予防法による届出で数えた値で、届け出られなかった患者は含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「伝染病統計」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450028",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "淋病の患者数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450028",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000002412846",
        "table": "29_性病患者数・り患率（人口１０万対），病類・都道府県別",
        "valueColumn": "平成10年/性病患者数・り患率(人口10万対),病類・都道府県別/患者数/りん病",
        "dataYear": "1996〜1998年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450028 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric gonorrhea-patients --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric gonorrhea-patients --src-dir /tmp/stats47-estat-files --write-local --out /tmp/gonorrhea-patients.json"
      }
    },
    "displayName": "厚生労働省「伝染病統計」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450028"
  },
  "seriesEnd": {
    "lastYear": 1998,
    "reason": "e-Stat にあるこの調査の統計表は1999年1〜3月分が最後で、1年分の値がそろうのは1998年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1996,
    "to": 1998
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
  "surveyId": "infectious-disease-statistics-1998",
  "isActive": false
};
