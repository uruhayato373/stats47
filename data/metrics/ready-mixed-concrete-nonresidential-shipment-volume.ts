import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const readyMixedConcreteNonresidentialShipmentVolume: MetricConfig = {
  "key": "ready-mixed-concrete-nonresidential-shipment-volume",
  "title": "店や工場などの建築向けの生コンクリートの出荷量",
  "unit": "千m³",
  "category": "miningindustry",
  "description": "県内の工場が、住宅以外の民間の建物のために1年に出荷した生コンクリートの量。",
  "note": "国や自治体が発注する建築は含まない。工場のある県で数え、出荷先の県ではない。1年の合計。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "経済産業省「生コンクリート流通統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550610",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "店や工場などの建築向けの生コンクリートの出荷量の県別の値を、e-Stat の表計算ファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00550610",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000031823738",
        "table": "平成30年 生コンクリート統計年報_調査結果",
        "valueColumn": "非住宅",
        "dataYear": "2007〜2018年",
        "accessedAt": "2027-01-02",
        "extraction": "年ごとのファイル・シート・列は台帳 data/estat/file-metrics/00550610.json にある。原本をSHA-256で照合し、列を見出しの文字で確かめる（packages/ops/src/open-data/ingest-estat-files.mjs）。",
        "verification": "47都道府県の合計が、原表の全国の値と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric ready-mixed-concrete-nonresidential-shipment-volume --download /tmp/stats47-estat-files && node --import tsx packages/ops/src/open-data/ingest-estat-files.mjs --metric ready-mixed-concrete-nonresidential-shipment-volume --src-dir /tmp/stats47-estat-files --write-local --out /tmp/ready-mixed-concrete-nonresidential-shipment-volume.json"
      }
    },
    "displayName": "経済産業省「生コンクリート流通統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550610"
  },
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "生コンクリート流通統計調査の県別の年報は2018年が最後"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2007,
    "to": 2018
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "ready-mixed-concrete-statistics",
  "isActive": false
};
