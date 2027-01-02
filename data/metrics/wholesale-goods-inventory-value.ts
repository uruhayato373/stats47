import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const wholesaleGoodsInventoryValue: MetricConfig = {
  "key": "wholesale-goods-inventory-value",
  "title": "卸売業の商品の在庫額",
  "unit": "百万円",
  "category": "commercial",
  "description": "商業統計調査で、県内の卸売業の事業所が持っていた販売用の商品の在庫額の合計。",
  "note": "調査の対象になった事業所が持つ商品の額で、仕入れたときの値段で数える。調査の時期の在庫で、1年間に動いた額ではない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "経済産業省「商業統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550020",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "卸売業の商品の在庫額の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00550020",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002253704",
        "table": "概況(平成20年4月3日公表)_4_概況統計表",
        "valueColumn": "概況第3表都道府県別、産業分類中分類別の事業所数、従業者数、年間商品販売額、商品手持額及び売場面積/卸売業計/商品手持額/(百万円)",
        "dataYear": "2002〜2007年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00550020 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric wholesale-goods-inventory-value --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric wholesale-goods-inventory-value --src-dir /tmp/stats47-estat-files --write-local --out /tmp/wholesale-goods-inventory-value.json"
      }
    },
    "displayName": "経済産業省「商業統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550020"
  },
  "seriesEnd": {
    "lastYear": 2007,
    "reason": "商業統計調査で商品手持額の県別の表を確かめられた最後の回が2007年"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2002, 2007]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "commercial-statistics",
  "isActive": false
};
