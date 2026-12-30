import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bathingBeachCount: MetricConfig = {
  "key": "bathing-beach-count",
  "title": "水浴場の数",
  "subtitle": "環境省が水質を調べた海水浴場など",
  "description": "環境省がとりまとめた、開設前の水質調査の結果がある水浴場の数。海水浴場のほか、湖や川の水浴場を含む。",
  "note": "2026年4月から6月にかけての調査で、全国731か所。開設しない水浴場の一部と、調査の結果が環境省に届いていない水浴場は含まないため、すべての海水浴場の数ではない。前の年度は744か所だった。海に面していない滋賀県、岐阜県、奈良県、長野県の値は、湖や川の水浴場。",
  "unit": "か所",
  "category": "tourism",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "環境省「水浴場（開設前）の水質調査結果」",
        "url": "https://www.env.go.jp/content/000409601.pdf",
        "license": "公共データ利用規約（第1.0版）準拠（環境省の利用規約 https://www.env.go.jp/mail.html）。出典を明記しstats47が抽出・集計。"
      },
      "provenance": {
        "publicationIndexUrl": "https://www.env.go.jp/water/suiyoku/index.html",
        "url": "https://www.env.go.jp/content/000409601.pdf",
        "pdfUrl": "https://www.env.go.jp/content/000409601.pdf",
        "pdfPage": 4,
        "table": "第２表 令和8年度水浴場（開設前）の水質調査結果",
        "valueColumn": "都道府県名",
        "dataYear": "令和8年4月上旬〜6月上旬の調査",
        "accessedAt": "2026-12-29",
        "extraction": "SHA-256を固定した原本の第２表（4〜53ページ）で、左端の県名の欄をつなげて数える（parse-prefecture-traits.mjs の parseBeaches）。stats47による加工。",
        "verification": "県名の欄に余りの文字がなく、合計が公表の731か所と一致する。原本のSHA-256先頭16桁はf857aa19611c0669。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-prefecture-traits.mjs --metric bathing-beach-count --write-local --out /tmp/bathing-beach-count.json"
      }
    },
    "displayName": "環境省「水浴場（開設前）の水質調査結果」",
    "url": "https://www.env.go.jp/water/suiyoku/index.html"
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
  "surveyScopeReason": "環境省が都道府県などの水質検査の結果をまとめたもので、統計調査を原典としないため",
  "isActive": false
};
