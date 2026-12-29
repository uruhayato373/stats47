import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const famousWaterCount: MetricConfig = {
  "key": "famous-water-count",
  "title": "名水百選の数",
  "subtitle": "昭和と平成の百選の合計",
  "description": "環境省が選んだ「名水百選」（1985年）と「平成の名水百選」（2008年）の、あわせて200か所を都道府県別に数えた値。湧水、河川、地下水、用水などを含む。",
  "note": "昭和の百選は昭和60年、平成の百選は平成20年の選定で、その後に加わったものはない。平成の百選は昭和の百選を対象から外して選ばれた。環境省が選んだ数で、湧水や名水の総数ではない。選ばれた名水は飲めることを保証するものではない。",
  "unit": "か所",
  "category": "landweather",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "環境省「名水百選」「平成の名水百選」",
        "url": "https://www.env.go.jp/press/files/jp/11537.pdf",
        "license": "公共データ利用規約（第1.0版）準拠（環境省の利用規約 https://www.env.go.jp/mail.html）。出典を明記しstats47が抽出・集計。昭和の百選の一覧ページは転載を認めていないため、名水の一覧は掲載せず、県別の数だけを載せる。"
      },
      "provenance": {
        "publicationIndexUrl": "https://water-pub.env.go.jp/water-pub/mizu-site/meisui/",
        "url": "https://www.env.go.jp/press/files/jp/11537.pdf",
        "pdfUrl": "https://www.env.go.jp/press/files/jp/11537.pdf",
        "pdfPage": 1,
        "table": "「平成の名水百選」一覧表・「名水百選」名水一覧（https://water-pub.env.go.jp/water-pub/mizu-site/meisui/list/index.html）",
        "valueColumn": "都道府県",
        "dataYear": "昭和60年と平成20年の選定（2008年までの合計）",
        "accessedAt": "2026-12-29",
        "extraction": "SHA-256を固定した2つの一覧から、名水ごとの都道府県を数えて足す（parse-prefecture-traits.mjs の parseMeisui）。stats47による加工。",
        "verification": "昭和と平成がそれぞれ100か所になることを確認。原本のSHA-256先頭16桁は平成がe6127f38f247c68b、昭和が042e584f9223bbc4。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-prefecture-traits.mjs --metric famous-water-count --write-local --out /tmp/famous-water-count.json"
      }
    },
    "displayName": "環境省「名水百選」「平成の名水百選」",
    "url": "https://water-pub.env.go.jp/water-pub/mizu-site/meisui/"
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
    "from": 2008,
    "to": 2008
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
  "surveyScopeReason": "環境省が選定した名水の一覧を数えた値で、統計調査を原典としないため",
  "isActive": false
};
