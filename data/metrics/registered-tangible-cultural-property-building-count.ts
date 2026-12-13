import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const registeredTangibleCulturalPropertyBuildingCount: MetricConfig = {
  "key": "registered-tangible-cultural-property-building-count",
  "title": "登録有形文化財（建造物）の件数",
  "description": "文化財保護法に基づき登録された登録有形文化財（建造物）の件数を、所在する都道府県別に数えた値。登録有形文化財（美術工芸品）は含めない。",
  "note": "2026年12月1日現在。複数県にまたがる2件（わたらせ渓谷鐵道笠松トンネル＝栃木・群馬、唐沢堰堤＝山梨・長野）は両県に計上するため、47都道府県の合計14,875件は全国の公表合計14,873件より2件多い。",
  "unit": "件",
  "category": "educationsports",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "文化庁「国宝・重要文化財等都道府県別指定件数一覧」",
        "url": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/shitei.html",
        "license": "公共データ利用規約（第1.0版）準拠（文部科学省ウェブサイト利用規約 https://www.mext.go.jp/b_menu/1351168.htm）。出典を明記しstats47が抽出・集計。"
      },
      "provenance": {
        "openData": { "datasetId": "bunka-cultural-property-counts-by-prefecture", "version": "2026-12-01", "table": "５．登録文化財" },
        "publicationIndexUrl": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/shitei.html",
        "url": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/excel/94472101_05.xlsx",
        "table": "５．登録文化財",
        "valueColumn": "登録有形文化財 建造物（B列）",
        "dataYear": "2026年12月1日現在",
        "accessedAt": "2026-12-12",
        "extraction": "非公開R2の原本manifestと原本をSHA-256照合して復元し（台帳 open-data.fetch-recipes の取得定義）、xlsxの県の行（A列の県名47行）を読んで登録有形文化財 建造物（B列）を取り出す（packages/ops/src/open-data/lib/parse-culture-tourism.mjs の parseBunkaCounts）。stats47による加工。",
        "verification": "47県の和14,875−全国の公表合計14,873（合計行の式はSUM−2）＝2は注③④の二重計上2件と一致。原本のSHA-256先頭16桁は895de2c3a3605ed5（94472101_05.xlsx）。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-culture-tourism.mjs --metric registered-tangible-cultural-property-building-count --write-local --out /tmp/registered-tangible-cultural-property-building-count.json（非公開R2の原本から復元。手元の原本を使う場合は --local-source を追加）"
      }
    },
    "displayName": "文化庁「国宝・重要文化財等都道府県別指定件数一覧」",
    "url": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/shitei.html"
  },
  "entities": ["prefecture"],
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential"
  },
  "years": { "from": 2026, "to": 2026 },
  "yearFormat": "calendar",
  "display": { "conversionFactor": 1, "decimalPlaces": 0 },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      { "denominator": { "kind": "population", "per": 100000 }, "unit": "件/10万人", "decimalPlaces": 2 },
      { "denominator": { "kind": "area", "per": 100 }, "unit": "件/100km²", "decimalPlaces": 2 }
    ]
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "文化庁の文化財指定・登録の行政台帳を都道府県別に集計した値で、統計調査を原典としないため",
  "isActive": true
};
