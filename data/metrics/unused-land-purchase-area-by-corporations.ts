import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const unusedLandPurchaseAreaByCorporations: MetricConfig = {
  "key": "unused-land-purchase-area-by-corporations",
  "title": "法人が事業用に買った未利用地の面積",
  "unit": "m²",
  "category": "landweather",
  "description": "県内の土地のうち、1年間に会社などの法人が事業に使うために買い、まだ使っていないものの面積。",
  "note": "年は調査の年で、その前の年の1年間に行われた取引を数える。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "国土交通省「土地保有・動態調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600980",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "法人が事業用に買った未利用地の面積の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00600980",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040434415",
        "table": "法人の土地売買状況_2-13_取引土地所在地（55区分），資産（2区分）及び未利用地（2区分）別法人数及び土地取引面積〔法人買主〕",
        "valueColumn": "土地取引面積〔法人買主〕/事業用資産/未利用地4)/m2",
        "dataYear": "2019〜2025年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00600980.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "列の見出しと、県の行の並びが台帳と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric unused-land-purchase-area-by-corporations --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric unused-land-purchase-area-by-corporations --src-dir /tmp/stats47-estat-files --write-local --out /tmp/unused-land-purchase-area-by-corporations.json"
      }
    },
    "displayName": "国土交通省「土地保有・動態調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00600980"
  },
  "seriesEnd": {
    "lastYear": 2025,
    "reason": "この調査の最も新しい回が2025年である"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2019,
    "to": 2025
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
  "surveyId": "land-ownership-dynamics-survey",
  "isActive": false
};
