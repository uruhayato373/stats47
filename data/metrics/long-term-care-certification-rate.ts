import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const longTermCareCertificationRate: MetricConfig = {
  "key": "long-term-care-certification-rate",
  "title": "要介護・要支援の認定率",
  "subtitle": "65歳以上",
  "unit": "％",
  "category": "socialsecurity",
  "description": "65歳以上の介護保険の被保険者のうち、要介護か要支援の認定を受けている人の割合。",
  "note": "2024年3月末の人数で計算した値。年齢の構成をそろえていないので、75歳以上や85歳以上の人が多い県ほど高くなりやすい。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「介護保険事業状況報告（年報）」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450351",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "都道府県別の認定者数（第4-1-1表）を第1号被保険者数（第2表）で割る。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450351",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040309018",
        "table": "第4-1-1表・第2表",
        "valueColumn": "（再掲）第1号被保険者の合計 ÷ 第1号被保険者数の計",
        "dataYear": "2023年度末",
        "accessedAt": "2026-12-24",
        "extraction": "2つのファイルをSHA-256で照合し、シートと列を見出しの文字で特定する（packages/ops/src/open-data/ingest-source-files.mjs）。",
        "verification": "47県の合計が公表の全国計と一致することを、認定者数と被保険者数の両方で確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric long-term-care-certification-rate --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric long-term-care-certification-rate --src-dir /tmp/stats47-source-files --write-local --out /tmp/long-term-care-certification-rate.json"
      }
    },
    "displayName": "厚生労働省「介護保険事業状況報告（年報）」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450351"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2023
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "long-term-care-insurance-annual-report",
  "isActive": true,
};
