import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const naturalMonumentCount: MetricConfig = {
  "key": "natural-monument-count",
  "title": "天然記念物の件数",
  "subtitle": "国指定・所在地を定めたもの",
  "description": "文化財保護法に基づき国が指定した天然記念物（特別天然記念物を含む）の件数を、所在する都道府県別に数えた値。動物・植物・地質鉱物と、それらが見られる地域のうち、学術上の価値が高いものが指定される。",
  "note": "2026年12月1日現在。史跡や名勝にも指定されたものを含む。地域を定めずに指定された96件（トキやカモシカなど）と、2つ以上の都府県にまたがる18件は、どの都道府県にも割り当てていないため、47都道府県の合計は928件で、全国の1,042件より少ない。都道府県や市町村が指定した天然記念物は含まない。",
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
        "openData": {
          "datasetId": "bunka-cultural-property-counts-by-prefecture",
          "version": "2026-12-01",
          "table": "４．史跡名勝天然記念物"
        },
        "publicationIndexUrl": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/shitei.html",
        "url": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/excel/94472101_04.xlsx",
        "table": "４．史跡名勝天然記念物",
        "valueColumn": "天然記念物を含む5列の和（R 天然・N 史天・Q 名天・S 天史・T 天名）",
        "dataYear": "2026年12月1日現在",
        "accessedAt": "2026-12-29",
        "extraction": "非公開R2の原本をSHA-256照合して復元し、xlsxの県の行47行から天然記念物を含む5列の和（R 天然・N 史天・Q 名天・S 天史・T 天名）を取り出す（packages/ops/src/open-data/lib/parse-culture-tourism.mjs の parseBunkaCounts）。stats47による加工。",
        "verification": "47県の和928＋二都府県以上18＋定めず96＝表の延べ件数の天然記念物1,042と一致。原本のSHA-256先頭16桁はa0c181c63630a701（94472101_04.xlsx）。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-culture-tourism.mjs --metric natural-monument-count --write-local --out /tmp/natural-monument-count.json（非公開R2の原本から復元。手元の原本を使う場合は --local-source を追加）"
      }
    },
    "displayName": "文化庁「国宝・重要文化財等都道府県別指定件数一覧」",
    "url": "https://www.bunka.go.jp/seisaku/bunkazai/shokai/shitei.html"
  },
  "entities": [
    "prefecture"
  ],
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential"
  },
  "years": {
    "from": 2026,
    "to": 2026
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
          "kind": "population",
          "per": 100000
        },
        "unit": "件/10万人",
        "decimalPlaces": 2
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "件/100km²",
        "decimalPlaces": 2
      }
    ]
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "文化庁の文化財指定の行政台帳を都道府県別に集計した値で、統計調査を原典としないため",
  "isActive": false
};
