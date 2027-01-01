import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const childObesityRateAge14: MetricConfig = {
  "key": "child-obesity-rate-age-14",
  "title": "肥満傾向の子どもの割合",
  "subtitle": "14歳（中学3年生）",
  "unit": "％",
  "category": "socialsecurity",
  "description": "肥満傾向とされた14歳の子どもの割合。性別・年齢・身長から求めた標準体重より20%以上重い場合を肥満傾向とする。",
  "note": "国立・公立・私立の学校から選んだ標本の値で、県ごとの小さな差は誤差のことがある。2021〜2023年度は健康診断を行う時期が年度末まで広がっていて、4〜6月に行った2024年度以降と単純には比べられない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "文部科学省「学校保健統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400002",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "都道府県表6の計（男女・設置者の合計）を、2021〜2025年度の5つのファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00400002",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040409512",
        "table": "都道府県表 統計表6",
        "valueColumn": "14歳（中学3年生）の計",
        "dataYear": "2021〜2025年度",
        "accessedAt": "2026-12-24",
        "extraction": "5年分のファイルをSHA-256で照合し、シートと列を見出しの文字で特定する（packages/ops/src/open-data/ingest-source-files.mjs）。「-」は該当者なしとして0、「X」は公表されない値として除く。",
        "verification": "47県の並びを県名で確かめ、公表の全国値が県の最小と最大の間に入ることを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric child-obesity-rate-age-14 --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric child-obesity-rate-age-14 --src-dir /tmp/stats47-source-files --write-local --out /tmp/child-obesity-rate-age-14.json"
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
        "statsDataId": "0003146560",
        "cdCat01": "10",
        "cdCat02": "100",
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003146560"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003107259",
        "cdCat01": "10",
        "cdCat02": "100",
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003107259"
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
        "statsDataId": "0003061938",
        "cdCat01": "10",
        "cdCat02": "100",
        "displayName": "文部科学省「学校保健統計調査」",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061938"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003039577",
        "cdCat01": "10",
        "cdCat02": "100",
        "cdTab": "0000020",
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003039577"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003037474",
        "cdCat01": "10",
        "cdCat02": "100",
        "cdTab": "0000020",
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003037474"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003037799",
        "cdCat01": "10",
        "cdCat02": "100",
        "cdTab": "0000020",
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003037799"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2006,
      2007,
      2008,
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
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "school-health-survey",
  "isActive": true,
};
