import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const urbanResidentFarmVolunteerMunicipalityShare: MetricConfig = {
  "key": "urban-resident-farm-volunteer-municipality-share",
  "title": "都市住民が農作業や植林のボランティアをする市町村の割合",
  "unit": "%",
  "category": "agriculture",
  "description": "農林業・植林・海岸の清掃などのボランティア活動に、都市に住む人が参加していると答えた市町村の割合。",
  "note": "政令指定都市と東京の特別区を除く市町村へのアンケートで、回答した市町村に対する割合。回答は県ごとに33から209市町村。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「農業農村地域資源・環境総合調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500243",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "都市住民が農作業や植林のボランティアをする市町村の割合の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500243",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000006103525",
        "table": "都市と農山漁村の共生・対流への取組(市区町村アンケート結果)_2_農山漁村側の取組状況(政令指定都市・東京特別区を除く。)_取組を行わない理由、NPO法人への支援",
        "valueColumn": "(3)都市住民が参加した農山漁村の環境維持・/保全活動等/コNPO法人への支援/都市住民が農作業、植林、海浜清掃等のボランティア活動に参加/市町村",
        "dataYear": "2002年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500243 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric urban-resident-farm-volunteer-municipality-share --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric urban-resident-farm-volunteer-municipality-share --src-dir /tmp/stats47-estat-files --write-local --out /tmp/urban-resident-farm-volunteer-municipality-share.json"
      }
    },
    "displayName": "農林水産省「農業農村地域資源・環境総合調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500243"
  },
  "seriesEnd": {
    "lastYear": 2002,
    "reason": "都市と農山漁村の共生・対流の市町村アンケートは2002年の回だけが e-Stat にある"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2002,
    "to": 2002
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
  "surveyId": "rural-resources-environment-survey",
  "isActive": false
};
