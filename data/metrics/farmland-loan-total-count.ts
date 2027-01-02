import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmlandLoanTotalCount: MetricConfig = {
  "key": "farmland-loan-total-count",
  "title": "新しく貸し借りされた農地の件数",
  "unit": "件",
  "category": "agriculture",
  "description": "耕作のために、1年間に貸し借りの権利が新しく設定された農地の件数。",
  "note": "農地法の許可・届出による賃借権の設定と、市町村の計画(農業経営基盤強化促進法)による利用権の設定の合計。農地バンクが貸した分は含まない。2010年は値の無い県がある。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「農地の権利移動・借賃等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500609",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "新しく貸し借りされた農地の件数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500609",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040248026",
        "table": "[参考]_2_利用権等の設定の総数（農地法第３条による賃借権設定＋農業経営基盤強化促進法による利用権設定）",
        "valueColumn": "総数/件数",
        "dataYear": "2010〜2022年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500609.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric farmland-loan-total-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric farmland-loan-total-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/farmland-loan-total-count.json"
      }
    },
    "displayName": "農林水産省「農地の権利移動・借賃等調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500609"
  },
  "seriesEnd": {
    "lastYear": 2022,
    "reason": "2023年の表から農地バンクが貸した分を合わせた集計に変わり、同じ範囲の値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2010, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022]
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
  "surveyId": "farmland-transfer-survey",
  "isActive": false
};
