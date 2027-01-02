import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const agriculturalZonePastureArea: MetricConfig = {
  "key": "agricultural-zone-pasture-area",
  "title": "農業用に指定された区域の採草放牧地の面積",
  "unit": "ha",
  "category": "agriculture",
  "description": "市町村が農業に使う土地と定めた農用地区域の中で、家畜の放牧やえさの草を採るために使う土地の面積。",
  "note": "市町村が農業振興地域の中に定めた農用地区域 (農業に使うと決めた土地) の中だけの面積で、区域の外の農地は含まない。牧草を育てる畑は耕地に数え、ここには含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「農業資源調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500240",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "農業用に指定された区域の採草放牧地の面積の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500240",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000012884579",
        "table": "農業資源調査_1_農振農用地区域内の農用地面積",
        "valueColumn": "採草放牧地",
        "dataYear": "2007年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500240 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric agricultural-zone-pasture-area --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric agricultural-zone-pasture-area --src-dir /tmp/stats47-estat-files --write-local --out /tmp/agricultural-zone-pasture-area.json"
      }
    },
    "displayName": "農林水産省「農業資源調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500240"
  },
  "seriesEnd": {
    "lastYear": 2007,
    "reason": "農業資源調査の県別の表は2007年の回だけが e-Stat にある"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2007,
    "to": 2007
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
  "surveyId": "agricultural-resources-survey",
  "isActive": false
};
