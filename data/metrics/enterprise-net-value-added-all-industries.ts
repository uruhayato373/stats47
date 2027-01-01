import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const enterpriseNetValueAddedAllIndustries: MetricConfig = {
  "key": "enterprise-net-value-added-all-industries",
  "title": "全産業の企業純付加価値額",
  "description": "全産業の企業純付加価値額を都道府県別に比較する。",
  "note": "必要な経理数値が得られた企業等について、企業本所所在地別に集計した2011年・2015年・2020年の各1年間の純付加価値。外国会社・法人でない団体、公務、農林漁業の個人経営等を除く。事業所へ按分したC6201とは県別帰属が異なる。GDPとは含まれる項目が異なる。政治団体・宗教は給与総額＋租税公課の特例算式で、全産業に単一の売上−費用式を当てはめない。",
  "unit": "百万円",
  "category": "economy",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004006330",
    "config": {
      "source": {
        "name": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004006330"
      },
      "provenance": {
        "url": "https://www.e-stat.go.jp/dbview?sid=0004006330",
        "table": "企業等に関する集計・経理第2表",
        "valueColumn": "261-2021 / AR / 0",
        "dataYear": "2020年（2021年調査）",
        "accessedAt": "2026-09-10",
        "sourceSha256": "fe29e201e3894547d4c9a19ab307e217efd8b17918a173c1598c7ad6b7282518",
        "extraction": "公式原表のSHAと定義、47県を検証して抽出。原単位の数値を保持。",
        "verification": "全国合計、重複、欠測、表行列、母集団、対象年を決定的に検算。",
        "restore": "node --env-file=apps/web/.env.development --import tsx .claude/scripts/themes/ingest-industry-core.mjs --write-local",
        "apiParameters": {
          "statsDataId": "0004006330",
          "cdCat01": "AR",
          "cdCat02": "0",
          "cdTab": "261-2021"
        },
        "pdfUrl": "https://www.stat.go.jp/data/e-census/2021/kekka/pdf/k_outline.pdf"
      }
    }
  },
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003219047",
        "cdTab": "5090",
        "cdCat01": "000",
        "cdCat02": "00010",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003219047"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003085560",
        "cdTab": "828",
        "cdCat01": "000",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "020",
            "960",
            "1460",
            "1750",
            "11210",
            "11380",
            "11900",
            "12340",
            "15680",
            "16020",
            "16640",
            "17470",
            "18080",
            "19200",
            "19840",
            "20540",
            "20750"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003085560"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "years": {
    "years": [
      2011,
      2015,
      2020
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "isActive": true
};
