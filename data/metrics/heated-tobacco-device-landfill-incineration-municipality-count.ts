import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const heatedTobaccoDeviceLandfillIncinerationMunicipalityCount: MetricConfig = {
  "key": "heated-tobacco-device-landfill-incineration-municipality-count",
  "title": "加熱式たばこの機器を埋め立てや焼却で処分する市区町村の数",
  "unit": "市区町村",
  "category": "safetyenvironment",
  "description": "回収した加熱式たばこの機器を、埋め立てるか焼却している市区町村の数。",
  "note": "回答した1,557市区町村だけの値。市区町村の数が多い県ほど大きくなりやすい。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "総務省「リチウムイオン電池等の回収・処分の実施状況に関する調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00200709",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "加熱式たばこの機器を埋め立てや焼却で処分する市区町村の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00200709",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040293645",
        "table": "リチウムイオン電池等及びその使用製品の回収・処分の実施状況に関する調査",
        "valueColumn": "2(1)処分の実施状況/v加熱式たばこ/(再掲)5埋め立てまたは6焼却、その両方をしている",
        "dataYear": "2024年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00200709.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric heated-tobacco-device-landfill-incineration-municipality-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric heated-tobacco-device-landfill-incineration-municipality-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/heated-tobacco-device-landfill-incineration-municipality-count.json"
      }
    },
    "displayName": "総務省「リチウムイオン電池等の回収・処分の実施状況に関する調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00200709"
  },
  "seriesEnd": {
    "lastYear": 2024,
    "reason": "この調査は2024年度の1回だけが e-Stat にある"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2024,
    "to": 2024
  },
  "yearFormat": "fiscal",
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
  "surveyId": "lithium-battery-disposal-survey",
  "isActive": false
};
