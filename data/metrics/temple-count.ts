import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const templeCount: MetricConfig = {
  "key": "temple-count",
  "title": "寺院数",
  "subtitle": "宗教法人",
  "description": "文化庁「宗教年鑑」の都道府県別の表にある、宗教法人の寺院の数。",
  "note": "令和6年12月31日現在（令和7年版）。宗教団体（宗教法人でないものを含む）ではなく、宗教法人の数。寺院の数であり、信者数や檀信徒数ではない。",
  "unit": "か所",
  "category": "educationsports",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "文化庁「宗教年鑑」令和7年版",
        "url": "https://www.bunka.go.jp/tokei_hakusho_shuppan/hakusho_nenjihokokusho/shukyo_nenkan/",
        "license": "公共データ利用規約（第1.0版）準拠（文部科学省ウェブサイト利用規約 https://www.mext.go.jp/b_menu/1351168.htm）。出典を明記しstats47が抽出・集計。"
      },
      "provenance": {
        "openData": { "datasetId": "bunka-shukyo-nenkan-by-prefecture", "version": "2024-12-31", "table": "第2部 宗教統計 ⑵都道府県別（冊子36〜37ページ）" },
        "publicationIndexUrl": "https://www.bunka.go.jp/tokei_hakusho_shuppan/hakusho_nenjihokokusho/shukyo_nenkan/",
        "url": "https://www.bunka.go.jp/tokei_hakusho_shuppan/hakusho_nenjihokokusho/shukyo_nenkan/pdf/r07nenkan.pdf",
        "table": "第2部 宗教統計 ⑵都道府県別（冊子36〜37ページ）",
        "pdfPage": 50,
        "valueColumn": "宗教法人 寺院",
        "dataYear": "令和6年12月31日現在（2024年）",
        "accessedAt": "2026-12-12",
        "extraction": "非公開R2の原本manifestと原本をSHA-256照合して復元し（台帳 open-data.fetch-recipes の取得定義）、pdftotext -raw の50ページの県の行（番号・県名・宗教団体6列・宗教法人3列）を読む。文字層が二重のため1回目だけを読み2回目と一致も確かめる（parseShukyoNenkan）。stats47による加工。",
        "verification": "47県の和が総数の行（宗教団体と宗教法人の神社・寺院・教会など9列）と全列で一致（全国 75,165）。原本のSHA-256先頭16桁は6018d32aba61cd18（r07nenkan.pdf）。信者数は教団ごとに数え方が違うため採らない。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-culture-tourism.mjs --metric temple-count --write-local --out /tmp/temple-count.json（非公開R2の原本から復元。手元の原本を使う場合は --local-source を追加）"
      }
    },
    "displayName": "文化庁「宗教年鑑」令和7年版",
    "url": "https://www.bunka.go.jp/tokei_hakusho_shuppan/hakusho_nenjihokokusho/shukyo_nenkan/"
  },
  "entities": ["prefecture"],
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential"
  },
  "years": { "from": 2024, "to": 2024 },
  "yearFormat": "calendar",
  "display": { "conversionFactor": 1, "decimalPlaces": 0 },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      { "denominator": { "kind": "population", "per": 100000 }, "unit": "か所/10万人", "decimalPlaces": 1 },
      { "denominator": { "kind": "area", "per": 100 }, "unit": "か所/100km²", "decimalPlaces": 2 }
    ]
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "文化庁の宗教年鑑（宗教法人の所轄庁への報告の集計）で、標本調査を原典としないため",
  "isActive": true
};
