import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const annualClearDays: MetricConfig = {
  "key": "annual-clear-days",
  "title": "年間快晴日数",
  "description": "1日の平均雲量（10分比）が1.5未満だった日の年間の日数。観測地点は都道府県庁所在地の気象台で、埼玉県は熊谷市、東京都は千代田区、滋賀県は彦根市、2017年以降は千葉県が銚子市、山口県が下関市の観測値を使う。県全体の平均ではなく、その地点の値である。",
  "note": "目視観測をやめた地点は快晴を数えなくなったため、2019年2月に8地点、2020年2月に28地点の値が無くなり、最新年の2020年に値があるのは11都道府県だけである。社会・人口統計体系は2020年で収集を中止している。47都道府県がそろう最後の年は2018年。出典: e-Stat「統計項目の定義 B 自然環境」https://www.e-stat.go.jp/koumoku/koumoku_teigi/B (2026-12-16 確認)",
  "unit": "日",
  "category": "landweather",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010102",
    "cdCat01": "B4104",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 1975,
    "to": 2020
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
    "isReversed": false,
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
  },
  "seoNote": "観測地点は県庁所在地の気象台。",
  "isActive": true,
};
