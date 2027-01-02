import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const forestryDailyWageMachineHauling: MetricConfig = {
  "key": "forestry-daily-wage-machine-hauling",
  "title": "機械で丸太を運び出す作業者の日給",
  "unit": "円",
  "category": "laborwage",
  "description": "機械を使って丸太を集め運び出す機械集運材作業者の、きまって支給される現金給与額の1人1日あたりの平均。",
  "note": "林業のさかんな30道県だけを調べた標本調査の値で、ほかの都府県の値は無い。ボーナスは含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「林業労働者職種別賃金調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450107",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "機械で丸太を運び出す作業者の日給の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450107",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000001257600",
        "table": "4_道県、職種、賃金形態別１日平均きまって支給する現金給与額、平均稼働率及び労働者数",
        "valueColumn": "第4表道県、職種、賃金形態別1日平均きまって支給する/現金給与額、平均稼働率及び労働者数(3―3)/機械集運材作業者/1日平均きまって支給/する現金給与額/計/円",
        "dataYear": "2000〜2004年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00450107 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric forestry-daily-wage-machine-hauling --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric forestry-daily-wage-machine-hauling --src-dir /tmp/stats47-estat-files --write-local --out /tmp/forestry-daily-wage-machine-hauling.json"
      }
    },
    "displayName": "厚生労働省「林業労働者職種別賃金調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450107"
  },
  "seriesEnd": {
    "lastYear": 2004,
    "reason": "e-Stat にあるこの調査の県別の表は2004年の回まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2000,
    "to": 2004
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
  "surveyId": "forestry-worker-wage-survey",
  "isActive": false
};
