import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const genericDrugDispensingShare: MetricConfig = {
  "key": "generic-drug-dispensing-share",
  "title": "後発医薬品の使用割合",
  "subtitle": "2026年3月",
  "unit": "％",
  "category": "socialsecurity",
  "description": "薬局で調剤された薬のうち、後発医薬品（ジェネリック）が占める割合。後発医薬品のある先発医薬品と後発医薬品の合計の数量に対する割合。",
  "note": "薬局のある県で集計した値で、患者の住む県とは限らない。2025年度の最後の月の値を使う。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「調剤医療費（電算処理分）の動向」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450482",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "市町村別後発医薬品割合の県計を、県ごとのシートから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450482",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=4&statInfId=000040535761",
        "table": "詳細版1 市町村別後発医薬品割合",
        "valueColumn": "県計の行の2026年3月の列",
        "dataYear": "2025年度（2026年3月）",
        "accessedAt": "2026-12-24",
        "extraction": "ファイルをSHA-256で照合し、県ごとのシートの県計の行と月の列を見出しの文字で特定する（packages/ops/src/open-data/ingest-source-files.mjs）。",
        "verification": "47県のシートの並びを県名で確かめ、県計が市町村の最小と最大の間に入ることを確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric generic-drug-dispensing-share --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric generic-drug-dispensing-share --src-dir /tmp/stats47-source-files --write-local --out /tmp/generic-drug-dispensing-share.json"
      }
    },
    "displayName": "厚生労働省「調剤医療費（電算処理分）の動向」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450482"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2025,
    "to": 2025
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "審査支払機関が処理した調剤レセプトを集計した業務の記録で、統計調査ではない",
  "isActive": true,
};
