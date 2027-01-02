import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const wildlandFireBurnedArea: MetricConfig = {
  "key": "wildland-fire-burned-area",
  "title": "林野火災で焼けた面積",
  "unit": "ha",
  "category": "safetyenvironment",
  "description": "林野火災で焼けた森林や原野などの1年間の面積。",
  "note": "森林だけでなく原野や牧野の火災も含む林野火災を数える。件数の少ない県では年ごとの変動が大きい。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「森林国営保険事業統計書」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00501006",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "林野火災で焼けた面積の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00501006",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031359835",
        "table": "附録_1_森林災害被害状況_林野火災都道府県別総括",
        "valueColumn": "焼損面積(ha)/25年",
        "dataYear": "1998〜2013年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00501006 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric wildland-fire-burned-area --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric wildland-fire-burned-area --src-dir /tmp/stats47-estat-files --write-local --out /tmp/wildland-fire-burned-area.json"
      }
    },
    "displayName": "農林水産省「森林国営保険事業統計書」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00501006"
  },
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "この事業統計書の統計表は2014年度 (平成26年度) の版を最後に e-Stat に無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1998,
    "to": 2013
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "national-forest-insurance-statistics",
  "isActive": false
};
