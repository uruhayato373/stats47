import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const kofunCount: MetricConfig = {
  "key": "kofun-count",
  "title": "古墳の数",
  "subtitle": "横穴を含む",
  "description": "周知の埋蔵文化財包蔵地のうち、古墳と横穴（斜面などに横向きに掘られた墓）の数。",
  "note": "令和3年度の文化庁の表による。遺跡として知られ、地図や台帳に載っている場所の数で、開発などで消滅したものも含む総数。まだ見つかっていないものは入らない。古墳だけの数ではなく横穴を含む。原典は古墳と横穴の内訳を載せていない。北海道・青森県・秋田県は0。",
  "unit": "か所",
  "category": "educationsports",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "文化庁「周知の埋蔵文化財包蔵地数」令和3年度",
        "url": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/pdf/93717701_02.pdf",
        "license": "公共データ利用規約（第1.0版）準拠（文部科学省ウェブサイト利用規約 https://www.mext.go.jp/b_menu/1351168.htm）。出典を明記しstats47が抽出・集計。"
      },
      "provenance": {
        "publicationIndexUrl": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/maizo.html",
        "url": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/pdf/93717701_02.pdf",
        "pdfUrl": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/pdf/93717701_02.pdf",
        "pdfPage": 3,
        "table": "参考資料 令和3年度 周知の埋蔵文化財包蔵地数",
        "valueColumn": "⑧古墳・横穴 A.概況 総数",
        "dataYear": "令和3年度（2021年度）",
        "accessedAt": "2026-12-29",
        "extraction": "SHA-256を固定した原本をpdftotext -layoutで読み、PDFの3ページの県の行から「⑧古墳・横穴 A.概況 総数」を取り出す（packages/ops/src/open-data/lib/parse-prefecture-traits.mjs の parseBuriedCulturalProperty）。stats47による加工。",
        "verification": "47県の和が公表の合計 159,953 と一致。原本のSHA-256先頭16桁は6b4081112c71bce9。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-prefecture-traits.mjs --metric kofun-count --write-local --out /tmp/kofun-count.json"
      }
    },
    "displayName": "文化庁「周知の埋蔵文化財包蔵地数」令和3年度",
    "url": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/pdf/93717701_02.pdf"
  },
  "entities": [
    "prefecture"
  ],
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential"
  },
  "years": {
    "from": 2021,
    "to": 2021
  },
  "yearFormat": "fiscal",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "か所/10万人",
        "decimalPlaces": 1
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "か所/100km²",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": false
};
