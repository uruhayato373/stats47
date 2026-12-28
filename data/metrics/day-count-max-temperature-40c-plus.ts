import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dayCountMaxTemperature40cPlus: MetricConfig = {
  "key": "day-count-max-temperature-40c-plus",
  "title": "酷暑日を観測した日数",
  "subtitle": "県内のいずれかの観測点で40℃以上",
  "unit": "日",
  "category": "landweather",
  "description": "1年間に、都道府県内の気象庁の観測点のどれかで日最高気温が40℃以上（酷暑日）になった日数。同じ日に複数の地点で観測しても1日と数える。",
  "note": "5月1日〜10月15日の観測値を数える。観測点の数と置き場所は県と年で違い、点の多い県ほど観測されやすい。富士山の観測点は山梨県と静岡県の両方に載るため、どちらにも数えない。40℃以上の日が無い県は0日。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "気象庁「過去の気象データ・ダウンロード」",
        "url": "https://www.data.jma.go.jp/risk/obsdl/index.php",
        "license": "公共データ利用規約（第1.0版）(https://www.jma.go.jp/jma/kishou/info/coment.html)。出典を明記しstats47が集計。"
      },
      "description": "気温を観測する全地点の日最高気温40℃以上の日を、都道府県ごとに日付の重なりを除いて数える。",
      "provenance": {
        "publicationIndexUrl": "https://www.data.jma.go.jp/risk/obsdl/index.php",
        "url": "https://www.data.jma.go.jp/risk/obsdl/show/table",
        "table": "地点ごとの「日最高気温40℃以上日数」（28日ごと、5月1日〜10月15日）と、該当した地点の日別の最高気温",
        "valueColumn": "日最高気温が40.0℃以上の日付の、県内の地点をまとめた重複のない数",
        "dataYear": "2016〜2026年（暦年）",
        "accessedAt": "2026-12-26",
        "extraction": "画面が使う top/station で地点の一覧を取り、show/table で全地点の28日ごとの40℃以上日数を読む。該当した地点だけ日別の最高気温を読み、県ごとに日付の重なりを除いて数える。要求の間隔は1.5秒。",
        "verification": "2026-12-26: 517行 (47県×11年)。該当した全地点で、日別値の日数と28日ごとの集計が一致した。2024〜2026年の6〜8月の75件 (地点と日) は、気象庁の「40度以上の日最高気温を観測した地点」の表と日付・県・地点・気温が一致した。2016〜2023年の42件は「過去の気象データ検索」の日ごとの値と一致した。40℃以上の日が無い年と県は、別の経路では確かめていない。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-jma-hot-days.mjs --write-local"
      }
    },
    "displayName": "気象庁「過去の気象データ・ダウンロード」",
    "url": "https://www.data.jma.go.jp/risk/obsdl/index.php"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2016,
    "to": 2026
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "weather-statistics",
  "isActive": false
};
