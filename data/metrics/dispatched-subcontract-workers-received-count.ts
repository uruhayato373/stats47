import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dispatchedSubcontractWorkersReceivedCount: MetricConfig = {
  "key": "dispatched-subcontract-workers-received-count",
  "title": "派遣・下請で来て働く人の数",
  "unit": "人",
  "category": "laborwage",
  "description": "ほかの会社などから派遣や下請で来て、県内の事業所で働いている人の数。民営の事業所と国・地方公共団体の事業所を合わせた数。",
  "note": "働いている先の事業所がある県で数える。派遣と下請の内訳は分けられていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "総務省統計局「事業所・企業統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00200551",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "派遣・下請で来て働く人の数の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00200551",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002417752",
        "table": "1_経営組織（２区分）別全事業所数，従業上の地位（６区分），男女別従業者数及び派遣・下請従業者数－全国，都道府県，市区町村(平成18年)",
        "valueColumn": "Total(continued)/他からの派遣・下請従業者数/常用雇用者(続き)/(再掲)うち他への派遣・下請従業者数/(b)/女/総数/Total",
        "dataYear": "2006年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 estat.file-metrics の 00200551 にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric dispatched-subcontract-workers-received-count --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric dispatched-subcontract-workers-received-count --src-dir /tmp/stats47-estat-files --write-local --out /tmp/dispatched-subcontract-workers-received-count.json"
      }
    },
    "displayName": "総務省統計局「事業所・企業統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00200551"
  },
  "seriesEnd": {
    "lastYear": 2006,
    "reason": "事業所・企業統計調査でこの項目の県別の表を確かめられた最後の回が2006年"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2006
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
  "surveyId": "establishment-enterprise-census-survey",
  "isActive": false
};
