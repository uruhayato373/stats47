import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const atagoPersimmonCultivatedArea: MetricConfig = {
  "key": "atago-persimmon-cultivated-area",
  "title": "柿の品種「愛宕」の栽培面積",
  "unit": "ha",
  "category": "agriculture",
  "description": "柿の品種「愛宕」を育てている畑の面積。",
  "note": "特産果樹生産動態等調査の値。調べた県の数が年によって違い、2007年産・2019年産・2021年産で減っている。値が無い県は、栽培が無いか調べられていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「特産果樹生産動態等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500503",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "柿の品種「愛宕」の栽培面積の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500503",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040042775",
        "table": "果樹品種別生産動向調査_1_かき",
        "valueColumn": "渋柿/未登録/愛宕/(秋王)",
        "dataYear": "2002〜2020年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500503.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric atago-persimmon-cultivated-area --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric atago-persimmon-cultivated-area --src-dir /tmp/stats47-estat-files --write-local --out /tmp/atago-persimmon-cultivated-area.json"
      }
    },
    "displayName": "農林水産省「特産果樹生産動態等調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500503"
  },
  "seriesEnd": {
    "lastYear": 2020,
    "reason": "値のある県が5つ以上ある年の最後が2020年産"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2020]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "special-fruit-production-survey",
  "isActive": false
};
