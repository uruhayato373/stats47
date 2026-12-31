import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const juniorHighFullSchoolLunchRate: MetricConfig = {
  "key": "junior-high-full-school-lunch-rate",
  "title": "完全給食を受けている中学生の割合",
  "subtitle": "公立中学校",
  "description": "公立中学校の生徒のうち、主食・おかず・ミルクがそろった完全給食を受けている生徒の割合。",
  "note": "各年5月1日現在。載せているのは調査のある年度だけで、間の年度の値は無い。おかずとミルクなどの補食給食と、ミルクだけの給食は含まない。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "文部科学省「学校給食実施状況等調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400802",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "都道府県別学校給食実施状況（公立中学校生徒数）の完全給食の生徒数を総数で割る。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00400802",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040482726",
        "table": "学校給食実施状況調査 第6表 都道府県別学校給食実施状況（公立中学校生徒数）",
        "valueColumn": "完全給食の生徒数 ÷ 総数 × 100",
        "dataYear": "2018・2021・2023・2025年度（各年5月1日現在）",
        "accessedAt": "2026-12-25",
        "extraction": "4年分のファイルをSHA-256で照合し、見出しと県名の並びを確かめて人数から割合を計算する（packages/ops/src/open-data/ingest-source-files.mjs）。",
        "verification": "47都道府県の生徒数の合計が原表の「計」と、計算した割合が原表の百分比と一致することを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric junior-high-full-school-lunch-rate --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric junior-high-full-school-lunch-rate --src-dir /tmp/stats47-source-files --write-local --out /tmp/junior-high-full-school-lunch-rate.json"
      }
    },
    "displayName": "文部科学省「学校給食実施状況等調査」",
    "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400802"
  },
  "supplementalSources": [
    {
      "years": [
        2015,
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003348325",
        "cdTab": "130",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "120"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "学校給食実施状況等調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003348325"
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
      2018,
      2021,
      2023,
      2025
    ]
  },
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "yearFormat": "fiscal",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "school-lunch-survey",
  "isActive": true
};
