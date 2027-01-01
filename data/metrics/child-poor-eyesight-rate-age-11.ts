import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const childPoorEyesightRateAge11: MetricConfig = {
  "key": "child-poor-eyesight-rate-age-11",
  "title": "裸眼視力1.0未満の子どもの割合",
  "subtitle": "11歳（小学6年生）",
  "unit": "％",
  "category": "socialsecurity",
  "description": "眼鏡やコンタクトレンズを外した視力が1.0未満の11歳の子どもの割合。",
  "note": "国立・公立・私立の学校から選んだ標本の値で、県ごとの小さな差は誤差のことがある。標本が少なく値が公表されない県が年に1〜4県あり、その県は順位に含まない。2021〜2023年度は健康診断を行う時期が年度末まで広がっていて、4〜6月に行った2024年度以降と単純には比べられない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "文部科学省「学校保健統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00400002",
        "license": "政府統計の総合窓口(e-Stat)利用規約 (https://www.e-stat.go.jp/terms-of-use)。出典を明記しstats47が抽出。"
      },
      "description": "都道府県表8の計（男女・設置者の合計）を、2021〜2025年度の5つのファイルから読む。",
      "provenance": {
        "publicationIndexUrl": "https://www.e-stat.go.jp/stat-search/files?toukei=00400002",
        "url": "https://www.e-stat.go.jp/stat-search/file-download?fileKind=0&statInfId=000040409514",
        "table": "都道府県表 統計表8",
        "valueColumn": "11歳（小学6年生）の計",
        "dataYear": "2021〜2025年度",
        "accessedAt": "2026-12-24",
        "extraction": "5年分のファイルをSHA-256で照合し、シートと列を見出しの文字で特定する（packages/ops/src/open-data/ingest-source-files.mjs）。「-」は該当者なしとして0、「X」は公表されない値として除く。",
        "verification": "47県の並びを県名で確かめ、公表の全国値が県の最小と最大の間に入ることを年ごとに確認。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric child-poor-eyesight-rate-age-11 --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric child-poor-eyesight-rate-age-11 --src-dir /tmp/stats47-source-files --write-local --out /tmp/child-poor-eyesight-rate-age-11.json"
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
        "statsDataId": "0003146847",
        "cdCat01": "10",
        "cdCat02": "70",
        "cdCat03": "10",
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003146847"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003107745",
        "cdCat01": "10",
        "cdCat02": "70",
        "cdCat03": "10",
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003107745"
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
        "statsDataId": "0003069083",
        "cdCat01": "10",
        "cdCat02": "70",
        "cdCat03": "10",
        "displayName": "文部科学省「学校保健統計調査」",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003069083"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003039922",
        "cdCat01": "10",
        "cdCat02": "70",
        "cdCat03": "10",
        "cdTab": "0000050",
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003039922"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003039913",
        "cdCat01": "10",
        "cdCat02": "70",
        "cdCat03": "10",
        "cdTab": "0000050",
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003039913"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003039924",
        "cdCat01": "10",
        "cdCat02": "70",
        "cdCat03": "10",
        "cdTab": "0000050",
        "displayName": "学校保健統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003039924"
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "school-health-survey",
  "isActive": true,
};
