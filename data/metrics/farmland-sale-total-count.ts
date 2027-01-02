import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmlandSaleTotalCount: MetricConfig = {
  "key": "farmland-sale-total-count",
  "title": "耕作のために売買された農地の件数",
  "unit": "件",
  "category": "agriculture",
  "description": "田や畑として使い続けるために、1年間に行われた農地の売買の件数。",
  "note": "農地法の許可・届出による売買と、市町村の計画(農業経営基盤強化促進法)による売買の合計。農地バンクなどの仲立ちする団体が買った分と売った分は、それぞれ数える。2010年は値の無い県がある。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「農地の権利移動・借賃等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500609",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "耕作のために売買された農地の件数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500609",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040414185",
        "table": "[参考]_1_耕作目的の所有権移転の総数（農地法第３条許可・届出＋農業経営基盤強化促進法による所有権移転）_所有権耕作地有償所有権移転",
        "valueColumn": "総数/件数",
        "dataYear": "2010〜2023年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500609.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric farmland-sale-total-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric farmland-sale-total-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/farmland-sale-total-count.json"
      }
    },
    "displayName": "農林水産省「農地の権利移動・借賃等調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500609"
  },
  "seriesEnd": {
    "lastYear": 2023,
    "reason": "2023年の調査が最新"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
    "to": 2023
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
