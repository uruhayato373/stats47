import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const earthquakeCountSeismicIntensity1Plus: MetricConfig = {
  "key": "earthquake-count-seismic-intensity-1-plus",
  "title": "震度1以上の地震が観測された回数",
  "subtitle": "県内のいずれかの観測点で観測",
  "unit": "回",
  "category": "landweather",
  "description": "1年間に、都道府県内の震度観測点のどれかで震度1以上を観測した地震の回数。県内の複数の地点で観測した地震も1回と数え、震源が県の外にある地震も含む。",
  "note": "震度観測点の数と置かれた場所は県ごとに違う。群発地震や大きな地震の後の余震がある年は回数が大きく増える（2016年の熊本県、2024年の石川県、2025年の鹿児島県のトカラ列島近海など）。単年の順位はこうした地震で大きく入れ替わるので、傾向は10年の合計や年ごとの中央値で見る。2016〜2025年の年ごとの回数の中央値が最も多いのは福島県の236回、10年の合計が最も多いのは鹿児島県の5,718回。回数は揺れの強さや被害の大きさ、これから起こる地震の確率を表さない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "気象庁「震度データベース」",
        "url": "https://www.data.jma.go.jp/eqdb/data/shindo/index.html",
        "license": "公共データ利用規約（第1.0版）(https://www.jma.go.jp/jma/kishou/info/coment.html)。出典を明記しstats47が集計。"
      },
      "description": "観測した都道府県と震度1以上を指定し、都道府県ごとに年別の地震回数を集計する。",
      "provenance": {
        "publicationIndexUrl": "https://www.data.jma.go.jp/eqdb/data/shindo/index.html",
        "url": "https://www.data.jma.go.jp/eqdb/data/shindo/api/",
        "table": "震度データベース検索の「震度別地震回数表」（年別回数・観測された震度で指定）",
        "valueColumn": "各年の震度1から震度7までの合計（応答の SS）",
        "dataYear": "2016〜2025年（暦年）",
        "accessedAt": "2026-12-26",
        "extraction": "検索画面と同じ条件（観測した都道府県1つ、震度1以上、年別の回数）を api/ に送り、年ごとの合計を読む。都道府県の番号は気象庁の画面の番号（山口県が70）で、JISの順に並べる。",
        "verification": "47県×10年の470件が、取り込みスクリプトと、検索条件を別に組み立てた取得とで一致した。香川県の2025年の6回は、同じ条件の地震一覧の6件と一致した。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-jma-seismic-count.mjs --write-local"
      }
    },
    "displayName": "気象庁「震度データベース」",
    "url": "https://www.data.jma.go.jp/eqdb/data/shindo/index.html"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2016,
    "to": 2025
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "気象庁が地震の観測記録から震度を集めた業務の記録で、統計調査を原典としないため",
  "isActive": false
};
