import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const workerHealthCheckupFindingsRate: MetricConfig = {
  "key": "worker-health-checkup-findings-rate",
  "title": "職場の健康診断の有所見率",
  "subtitle": "労働者50人以上の事業場",
  "unit": "％",
  "category": "socialsecurity",
  "description": "職場の定期健康診断を受けた人のうち、いずれかの検査項目で異常の所見があった人の割合。",
  "note": "報告の義務がある、労働者が50人以上の事業場の結果で、小さな事業場や自営業の人は含まない。年齢の構成をそろえていないので、働く人の年齢が高い県ほど高くなりやすい。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「定期健康診断結果報告」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450211",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "都道府県別の所見のあった者の数を、受診者数で割る。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00450211",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040326429",
        "table": "令和6年定期健康診断実施結果（都道府県別）",
        "valueColumn": "所見のあった者の人数 ÷ 受診者数",
        "dataYear": "2024年",
        "accessedAt": "2026-12-24",
        "extraction": "原本をSHA-256で照合し、シートと列を見出しの文字で特定する（packages/ops/src/open-data/ingest-source-files.mjs）。",
        "verification": "47都道府県の合計が、受診者数と所見のあった者の数の両方で公表の合計と一致することを確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric worker-health-checkup-findings-rate --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric worker-health-checkup-findings-rate --src-dir /tmp/stats47-source-files --write-local --out /tmp/worker-health-checkup-findings-rate.json"
      }
    },
    "displayName": "厚生労働省「定期健康診断結果報告」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450211"
  },
  "supplementalSources": [
    {
      "years": [
        2015,
        2016,
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003326702",
        "cdCat02": "140",
        "displayName": "定期健康診断結果報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003326702"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2015,
      2016,
      2017,
      2024
    ]
  },
  "yearFormat": "calendar",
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
  "surveyScope": "not-applicable",
  "surveyScopeReason": "事業者が労働基準監督署へ提出した報告を集計した記録で、統計調査ではない",
  "isActive": true,
};
