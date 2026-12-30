import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const islandCount: MetricConfig = {
  "key": "island-count",
  "title": "島の数",
  "subtitle": "国土地理院の計数",
  "description": "国土地理院が電子国土基本図の地図データから数えた、都道府県ごとの島の数。人が住んでいない島を含む。",
  "note": "2022年1月時点の地図データによる。全国は14,125島。2つの府県にまたがる7島は両方の府県に数えるため、都道府県の値の合計は14,129になる（全国には本州・四国・九州の3島を含む）。海に面していない県と大阪府は0。数えるのは、法令に基づく島と、周囲0.1km以上の自然にできた陸地で、湖や川の中の島は含まない。1987年に海上保安庁が公表した6,852島とは数え方が違う。",
  "unit": "島",
  "category": "landweather",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "総務省統計局「日本統計年鑑」都道府県別島の数（国土地理院「我が国の島の数一覧」）",
        "url": "https://www.stat.go.jp/data/nenkan/75nenkan/zuhyou/y750102000.xlsx",
        "license": "総務省統計局の利用規約（CC BY 4.0 互換。https://www.stat.go.jp/info/riyou.html）。出典を明記しstats47が抽出・集計。"
      },
      "provenance": {
        "publicationIndexUrl": "https://www.stat.go.jp/data/nenkan/75nenkan/01.html",
        "url": "https://www.stat.go.jp/data/nenkan/75nenkan/zuhyou/y750102000.xlsx",
        "table": "第75回 日本統計年鑑 1-2 都道府県別島の数",
        "valueColumn": "島の数（D列・I列）",
        "dataYear": "令和4年1月時点の地図データ（2022年）",
        "accessedAt": "2026-12-29",
        "extraction": "SHA-256を固定した原本の県の行（番号と県名を照合）から島の数を取り出す。「-」は島なしで0とする（parse-prefecture-traits.mjs の parseIslandCounts）。stats47による加工。",
        "verification": "47都道府県の和14,129 − 2府県にまたがる島の重複7 + 本州・四国・九州の3 = 全国14,125 と一致。原本のSHA-256先頭16桁は039d1a6619c9bf6d。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-prefecture-traits.mjs --metric island-count --write-local --out /tmp/island-count.json"
      }
    },
    "displayName": "総務省統計局「日本統計年鑑」都道府県別島の数（国土地理院「我が国の島の数一覧」）",
    "url": "https://www.stat.go.jp/data/nenkan/75nenkan/01.html"
  },
  "entities": [
    "prefecture"
  ],
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "years": {
    "from": 2022,
    "to": 2022
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "島/100km²",
        "decimalPlaces": 2
      }
    ]
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "国土地理院が地図データから数えた値で、統計調査を原典としないため",
  "isActive": false
};
