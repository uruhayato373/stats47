import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const sawnwoodOutOfPrefectureShipmentVolume: MetricConfig = {
  "key": "sawnwood-out-of-prefecture-shipment-volume",
  "title": "県外へ出荷した製材品の量",
  "unit": "千m³",
  "category": "agriculture",
  "description": "製材工場が1年間に販売した製材品のうち、ほかの都道府県へ出荷した量。",
  "note": "木材需給報告書の値。製材工場が販売した分だけが対象で、工場のある県で数えている。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「木材需給報告書」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500219",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "県外へ出荷した製材品の量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00500219",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031324631",
        "table": "都道府県別、地域別、月別統計_2-1-10_木材産業の動向 製材業_製材品の出荷先別出荷量（販売量のみ）",
        "valueColumn": "単位:千m3/他県へ",
        "dataYear": "2005〜2014年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00500219.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric sawnwood-out-of-prefecture-shipment-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric sawnwood-out-of-prefecture-shipment-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/sawnwood-out-of-prefecture-shipment-volume.json"
      }
    },
    "displayName": "農林水産省「木材需給報告書」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500219"
  },
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "この表の形で e-Stat にある表計算ファイルは2014年の木材需給報告書が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2005,
    "to": 2014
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
