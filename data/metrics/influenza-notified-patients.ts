import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const influenzaNotifiedPatients: MetricConfig = {
  "key": "influenza-notified-patients",
  "title": "届け出られたインフルエンザの患者数",
  "unit": "人",
  "category": "socialsecurity",
  "description": "1年間に医師から届け出られたインフルエンザの患者の数。",
  "note": "旧伝染病予防法などによる届出で数えた値で、届け出られなかった患者は含まない。流行の大きさではなく届出の多さに左右される。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「伝染病統計」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450028",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "届け出られたインフルエンザの患者数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450028",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=1&statInfId=000002412857",
        "table": "7_届出伝染病患者数，病類・性・都道府県（１３大都市・中核市再掲）別",
        "valueColumn": "伝染病統計/届出伝染病患者数,病類・性・都道府県(13大都市・中核市再掲)別/インフルエンザ/総数",
        "dataYear": "1996〜1998年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450028 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric influenza-notified-patients --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric influenza-notified-patients --src-dir /tmp/stats47-estat-files --write-local --out /tmp/influenza-notified-patients.json"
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
  "surveyId": "infectious-disease-statistics-1998",
  "isActive": false
};
