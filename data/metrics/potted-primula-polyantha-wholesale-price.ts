import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pottedPrimulaPolyanthaWholesalePrice: MetricConfig = {
  "key": "potted-primula-polyantha-wholesale-price",
  "title": "卸売市場での鉢植えのプリムラ・ポリアンサ1鉢の価格",
  "unit": "円",
  "category": "agriculture",
  "description": "県内の花の卸売市場で取引された鉢植えのプリムラ・ポリアンサの、1鉢当たりの平均の価格。",
  "note": "調査した花の卸売市場がある県の値で、花を育てた県の値ではない。滋賀県は2002年から公表されていない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「花き卸売市場調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500229",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "卸売市場での鉢植えのプリムラ・ポリアンサ1鉢の価格の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500229",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000006895634",
        "table": "花き流通統計調査報告_2-2_都道府県別卸売数量・価額・価格累年統計_鉢もの類・花壇用苗もの類_群馬(平成13年～平成20年)",
        "valueColumn": "ポリアンサ/卸売価格/1鉢(本)当たり円",
        "dataYear": "2001〜2006年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500229.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric potted-primula-polyantha-wholesale-price --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric potted-primula-polyantha-wholesale-price --src-dir /tmp/stats47-estat-files --write-local --out /tmp/potted-primula-polyantha-wholesale-price.json"
      }
    },
    "displayName": "農林水産省「花き卸売市場調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500229"
  },
  "seriesEnd": {
    "lastYear": 2006,
    "reason": "この品目の県別の値が公表された最後の年が2006年"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2001,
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
  "surveyId": "flower-wholesale-market-survey",
  "isActive": false
};
