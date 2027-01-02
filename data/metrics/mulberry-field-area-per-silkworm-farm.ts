import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mulberryFieldAreaPerSilkwormFarm: MetricConfig = {
  "key": "mulberry-field-area-per-silkworm-farm",
  "title": "養蚕農家1戸当たりの桑畑の面積",
  "unit": "a",
  "category": "agriculture",
  "description": "養蚕農家1戸が持つ、カイコのえさになる桑の畑の平均の広さ。",
  "note": "養蚕農家が数戸だけの県も含むため、そうした県の値は1戸の変化で大きく動く。使っていない桑畑も含む。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「蚕業に関する調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500506",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "養蚕農家1戸当たりの桑畑の面積の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500506",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002657564",
        "table": "都道府県別年次別関連統計表_1-1_都府県別養蚕概況_平成２０年度養蚕概況",
        "valueColumn": "一戸当たり/桑園/面積(a)",
        "dataYear": "2004〜2008年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500506 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric mulberry-field-area-per-silkworm-farm --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric mulberry-field-area-per-silkworm-farm --src-dir /tmp/stats47-estat-files --write-local --out /tmp/mulberry-field-area-per-silkworm-farm.json"
      }
    },
    "displayName": "農林水産省「蚕業に関する調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500506"
  },
  "seriesEnd": {
    "lastYear": 2008,
    "reason": "蚕業に関する参考統計の県別の表は2008年度の回が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2004,
    "to": 2008
  },
  "yearFormat": "fiscal",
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
  "surveyId": "sericulture-survey",
  "isActive": false
};
