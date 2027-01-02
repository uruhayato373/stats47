import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const educationFarmFinancialSupportMunicipalityCount: MetricConfig = {
  "key": "education-farm-financial-support-municipality-count",
  "title": "教育ファームにお金の支援をする市区町村の数",
  "unit": "市区町村",
  "category": "educationsports",
  "description": "教育ファームは、農家などの指導を受けながら種まきや収穫などの作業を続けて体験する取り組み。その取り組みに財政的な支援をしている市区町村の数。",
  "note": "市区町村の数を数えた値なので、市区町村の多い県ほど大きくなりやすい。県ごとの市区町村の数は合併で年により変わる。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「農林漁業体験学習の取組（教育ファーム）実態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500900",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "教育ファームにお金の支援をする市区町村の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500900",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000008640786",
        "table": "平成22年度農林漁業体験学習の取組（教育ファーム）実態調査_統計表（速報）",
        "valueColumn": "「教育ファーム」の取組に対する財政的な支援/1)/市区町村数",
        "dataYear": "2008〜2010年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00500900 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric education-farm-financial-support-municipality-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric education-farm-financial-support-municipality-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/education-farm-financial-support-municipality-count.json"
      }
    },
    "displayName": "農林水産省「農林漁業体験学習の取組（教育ファーム）実態調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500900"
  },
  "seriesEnd": {
    "lastYear": 2010,
    "reason": "教育ファームの実態調査の表は2010年度の回を最後に e-Stat に無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2008,
    "to": 2010
  },
  "yearFormat": "fiscal",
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
  "surveyId": "education-farm-survey",
  "isActive": false
};
