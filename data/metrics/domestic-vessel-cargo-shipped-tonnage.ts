import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const domesticVesselCargoShippedTonnage: MetricConfig = {
  "key": "domestic-vessel-cargo-shipped-tonnage",
  "title": "船で国内に運び出された貨物の量",
  "unit": "千t",
  "category": "infrastructure",
  "description": "県内の港で国内航路の貨物船に積み、県内や他の県の港へ運んだ貨物の1年度の重さ。",
  "note": "営業用の船が運んだ分だけを数え、外国との貿易は含まない。同じ県の港へ運んだ分も含む。海に面していない県など、表に無い県は順位に含まれない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「内航船舶輸送統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600340",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "船で国内に運び出された貨物の量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600340",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002949869",
        "table": "流動表_11_都道府県間流動表（営業用）",
        "valueColumn": "(平成20年度)/合計",
        "dataYear": "2005〜2008年度",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00600340.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric domestic-vessel-cargo-shipped-tonnage --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric domestic-vessel-cargo-shipped-tonnage --src-dir /tmp/stats47-estat-files --write-local --out /tmp/domestic-vessel-cargo-shipped-tonnage.json"
      }
    },
    "displayName": "国土交通省「内航船舶輸送統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600340"
  },
  "seriesEnd": {
    "lastYear": 2008,
    "reason": "都道府県の間の流動表がある表計算ファイルは、2008年度の回が e-Stat で最後である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2005,
    "to": 2008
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
  "surveyId": "coastal-shipping-transport-statistics",
  "isActive": false
};
