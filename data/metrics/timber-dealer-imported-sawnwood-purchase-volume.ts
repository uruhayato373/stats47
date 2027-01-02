import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const timberDealerImportedSawnwoodPurchaseVolume: MetricConfig = {
  "key": "timber-dealer-imported-sawnwood-purchase-volume",
  "title": "木材販売業者が仕入れた輸入製材品の量",
  "unit": "千m³",
  "category": "agriculture",
  "description": "木材販売業者が1年間に仕入れた輸入製材品の量。",
  "note": "2001年の木材流通構造調査の値。木材を仕入れて売る販売業者の事業所が対象で、事業所のある県で数えている。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「木材需給報告書」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500219",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "木材販売業者が仕入れた輸入製材品の量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500219",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000006423820",
        "table": "木材販売業者（地域別・都道府県別）_3_販売金額規模別・輸入製品の品目別仕入量_総数",
        "valueColumn": "輸入製材品/仕入量",
        "dataYear": "2001年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500219.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric timber-dealer-imported-sawnwood-purchase-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric timber-dealer-imported-sawnwood-purchase-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/timber-dealer-imported-sawnwood-purchase-volume.json"
      }
    },
    "displayName": "農林水産省「木材需給報告書」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500219"
  },
  "seriesEnd": {
    "lastYear": 2001,
    "reason": "平成13年（2001年）木材流通構造調査の県別の表計算ファイルはこの1回分だけが e-Stat にある"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2001,
    "to": 2001
  },
  "yearFormat": "calendar",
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
  "surveyId": "wood-supply-demand-report",
  "isActive": false
};
