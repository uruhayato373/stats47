import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const historicSiteScenicNaturalMonumentCount: MetricConfig = {
  "key": "historic-site-scenic-natural-monument-count",
  "title": "史跡・名勝・天然記念物の件数",
  "subtitle": "国指定・特別を含む",
  "description": "文化財保護法に基づき国が指定した史跡・名勝・天然記念物（特別史跡・特別名勝・特別天然記念物を含む）の件数を、所在する都道府県別に数えた値。史跡かつ名勝のように2種以上に指定されたものも1件として数える。",
  "note": "2026年12月1日現在。47都道府県の合計3,141件は、全国の小計3,283件のうち、2つ以上の都府県にまたがる46件と所在地を定めない96件（天然記念物の地域を定めず指定したもの）を県に割り当てない分を除いた値。表の延べ件数3,398は2種以上に指定されたものを種別ごとに重ねて数えた値で、この指標とは異なる。",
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
        "openData": { "datasetId": "bunka-cultural-property-counts-by-prefecture", "version": "2026-12-01", "table": "４．史跡名勝天然記念物" },
        "publicationIndexUrl": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/shitei.html",
        "url": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/excel/94472101_04.xlsx",
        "table": "４．史跡名勝天然記念物",
        "valueColumn": "史跡名勝天然記念物の計（史跡・史名・史天・名勝・名史・名天・天然・天史・天名の9列の和。L〜T列。U列の計と一致）",
        "dataYear": "2026年12月1日現在",
        "accessedAt": "2026-12-12",
        "extraction": "非公開R2の原本manifestと原本をSHA-256照合して復元し（台帳 open-data.fetch-recipes の取得定義）、xlsxの県の行（A列の県名47行）を読んで史跡名勝天然記念物の計（史跡・史名・史天・名勝・名史・名天・天然・天史・天名の9列の和。L〜T列。U列の計と一致）を取り出す（packages/ops/src/open-data/lib/parse-culture-tourism.mjs の parseBunkaCounts）。stats47による加工。",
        "verification": "47県の行ごとにU列の計が9列の和と一致。47県の和3,141＋二都府県以上46＋定めず96＝全国の小計3,283と一致。延べ件数3,398は種別の重複計上を含む別の定義（3,283＋2種以上の指定115）のため使わない。原本のSHA-256先頭16桁はa0c181c63630a701（94472101_04.xlsx）。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-culture-tourism.mjs --metric historic-site-scenic-natural-monument-count --write-local --out /tmp/historic-site-scenic-natural-monument-count.json（非公開R2の原本から復元。手元の原本を使う場合は --local-source を追加）"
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
