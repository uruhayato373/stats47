import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const activeVolcanoCount: MetricConfig = {
  "key": "active-volcano-count",
  "title": "活火山の数",
  "subtitle": "県境の火山は両方の県に数える",
  "description": "気象庁の活火山リストにある111の活火山を、所在地の都道府県ごとに数えた値。活火山は、おおむね過去1万年以内に噴火した火山と、現在活発な噴気活動のある火山のこと。",
  "note": "県境にある火山は、所在地に書かれた県のすべてに数えるため、都道府県の値を足すと111より多くなる。北海道の31には北方領土の11火山を含む（除くと20で、東京都の21を下回る）。東京都の21はすべて伊豆・小笠原諸島の火山。海底火山を含む。火山の数であり、噴火の起こりやすさや危険度ではない。",
  "unit": "か所",
  "category": "landweather",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "気象庁「活火山リスト」",
        "url": "https://www.data.jma.go.jp/vois/data/filing/souran/main/kakkazanrisut_b.pdf",
        "license": "公共データ利用規約（第1.0版）準拠（気象庁ホームページについて https://www.jma.go.jp/jma/kishou/info/coment.html）。出典を明記しstats47が抽出・集計。"
      },
      "provenance": {
        "publicationIndexUrl": "https://www.data.jma.go.jp/vois/data/filing/souran/menu_jma_hp.html",
        "url": "https://www.data.jma.go.jp/vois/data/filing/souran/main/kakkazanrisut_b.pdf",
        "pdfUrl": "https://www.data.jma.go.jp/vois/data/filing/souran/main/kakkazanrisut_b.pdf",
        "pdfPage": 1,
        "table": "日本活火山総覧（第4版）追補 活火山リスト（その1・その2）",
        "valueColumn": "所在地",
        "dataYear": "2026年時点の111火山（2017年の男体山の追加後。気象庁「活火山とは」で2026-12-29に現在も111であることを確認）",
        "accessedAt": "2026-12-29",
        "extraction": "SHA-256を固定した原本の2ページをpdftotext -layoutで読み、番号のある行の所在地から都道府県を取り出して数える（parse-prefecture-traits.mjs の parseActiveVolcanoes）。stats47による加工。",
        "verification": "1〜111の番号がすべて1回ずつある。原本のSHA-256先頭16桁は4766a125ce081dbe。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-prefecture-traits.mjs --metric active-volcano-count --write-local --out /tmp/active-volcano-count.json"
      }
    },
    "displayName": "気象庁「活火山リスト」",
    "url": "https://www.data.jma.go.jp/vois/data/filing/souran/menu_jma_hp.html"
  },
  "entities": [
    "prefecture"
  ],
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
    "isCalculated": false
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "気象庁が選定した活火山の一覧を所在地別に数えた値で、統計調査を原典としないため",
  "isActive": false
};
