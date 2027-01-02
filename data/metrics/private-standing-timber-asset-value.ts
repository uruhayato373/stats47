import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const privateStandingTimberAssetValue: MetricConfig = {
  "key": "private-standing-timber-asset-value",
  "title": "立木の資産額",
  "subtitle": "民有地",
  "unit": "億円",
  "category": "agriculture",
  "description": "家計と企業が持つ森林に生えている木を時価で評価した資産額。林地の価値は含まない。",
  "note": "各年末時点の国の推計。国や地方公共団体などが持つ森林は含まない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "内閣府「国民経済計算」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00100409",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "立木の資産額（民有地）の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00100409",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000002031751",
        "table": "４．参考表_3. 土地および森林資産額の都道府県別内訳（民有地）_平成2年～平成10年",
        "valueColumn": "平成10暦年末(1998)/合計/森林/立木",
        "dataYear": "1969〜1998年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00100409.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric private-standing-timber-asset-value --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric private-standing-timber-asset-value --src-dir /tmp/stats47-estat-files --write-local --out /tmp/private-standing-timber-asset-value.json"
      }
    },
    "displayName": "内閣府「国民経済計算」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00100409"
  },
  "seriesEnd": {
    "lastYear": 1998,
    "reason": "土地と森林の資産額を都道府県別に分けた表は、1998年末の分を最後に e-Stat に無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1969,
    "to": 1998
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
  "surveyId": "national-accounts",
  "isActive": false
};
