import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const schoolCounselorRegularPlacementRateJuniorHigh: MetricConfig = {
  "key": "school-counselor-regular-placement-rate-junior-high",
  "title": "スクールカウンセラーを定期配置する学校の割合",
  "subtitle": "中学校",
  "unit": "％",
  "category": "educationsports",
  "description": "スクールカウンセラーを定期的に配置している中学校の割合。週4時間以上と週4時間未満の配置を合計した。",
  "note": "国立・公立・私立の学校から選んだ標本の値で、県ごとの小さな差は誤差のことがある。不定期の配置は含まない。相談できた子どもの数を表す値ではない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "文部科学省「学校保健統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400002",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "都道府県表9の計（男女・設置者の合計）を、2021〜2025年度の5つのファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00400002",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040409515",
        "table": "都道府県表 統計表9",
        "valueColumn": "中学校の定期配置（週4時間以上と週4時間未満の和）",
        "dataYear": "2021〜2025年度",
        "accessedAt": "2026-12-24",
        "extraction": "5年分のファイルをSHA-256で照合し、シートと列を見出しの文字で特定する（packages/ops/src/open-data/ingest-source-files.mjs）。「-」は該当者なしとして0、「X」は公表されない値として除く。",
        "verification": "47県の並びを県名で確かめ、公表の全国値が県の最小と最大の間に入ることを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric school-counselor-regular-placement-rate-junior-high --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric school-counselor-regular-placement-rate-junior-high --src-dir /tmp/stats47-source-files --write-local --out /tmp/school-counselor-regular-placement-rate-junior-high.json"
      }
    },
    "displayName": "文部科学省「学校保健統計調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400002"
  },
  "supplementalSources": [
    {
      "years": [
        2015,
        2016,
        2017,
        2018,
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003146561",
        "cdCat01": "20",
        "cdCat03": "0000020",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "10",
            "20"
          ]
        },
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003146561"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003107295",
        "cdCat01": "20",
        "cdCat03": "0000020",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "10",
            "20"
          ]
        },
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003107295"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010,
        2011,
        2012,
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061942",
        "cdCat01": "20",
        "cdCat03": "0000020",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "10",
            "20"
          ]
        },
        "displayName": "文部科学省「学校保健統計調査」",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061942"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2010,
      2011,
      2012,
      2013,
      2014,
      2015,
      2016,
      2017,
      2018,
      2019,
      2021,
      2022,
      2023,
      2024,
      2025
    ]
  },
  "yearFormat": "fiscal",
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
  "surveyId": "school-health-survey",
  "isActive": true,
};
