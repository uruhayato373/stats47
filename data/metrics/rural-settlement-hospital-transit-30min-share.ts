import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ruralSettlementHospitalTransit30minShare: MetricConfig = {
  "key": "rural-settlement-hospital-transit-30min-share",
  "title": "病院・診療所まで公共交通で30分以上の農業集落の割合",
  "unit": "％",
  "category": "agriculture",
  "note": "農業集落の中心地から最も近い病院・診療所まで、公共交通機関（バス停・駅までの徒歩を含む）で30分以上かかる集落の割合。経路が計算できない「計測不能」の集落（全国の20.6%、県により6.3〜54.5%）は分母に含め、30分以上には数えないので、実際の割合の下限にあたる。計測不能の割合が高い県ほど低く出る。施設は2024年12月、路線は2024年10月時点。市街地を含む全県民の割合ではない。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "農林水産省「農業集落カード（地域指標データ）」生活関連施設までの所要時間",
        "url": "https://www.maff.go.jp/j/tokei/census/shuraku_data/index.html",
        "license": "公共データ利用規約（第1.0版）(https://www.maff.go.jp/j/use/link.html)。出典を明記しstats47が抽出・集計。"
      },
      "description": "2025年農林業センサスの農業集落ごとの所要時間の区分（15分未満・15〜30分・30分〜1時間・1時間〜1時間半・1時間半以上・計測不能）から、30分以上の3区分の集落数を全集落数で割った値。",
      "provenance": {
        "publicationIndexUrl": "https://www.maff.go.jp/j/tokei/census/shuraku_data/index.html",
        "url": "https://www.maff.go.jp/j/tokei/census/shuraku_data/2025/ia/IA0005_2025_2025_01.xlsx",
        "table": "IA0005 生活関連施設までの所要時間（_01・_02の2ファイル）",
        "valueColumn": "病院・診療所_所要時間_公共交通機関（区分1〜6）",
        "dataYear": "2025年農業集落基準（施設データは2024年）",
        "accessedAt": "2026-12-24",
        "extraction": "集落コードが000でない行の区分を県別に数え、区分3〜5÷区分1〜6（packages/ops/src/open-data/ingest-source-files.mjs）。区分の意味は同じページの作成方法と定義書による。",
        "verification": "区分1〜6の集落数が、同じ農業集落カードのSA7012の県計と47県すべて一致（全国138,322）。30分以上の数を県別に公表した表は確認できていないため、分子は別の表と照合していない。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric rural-settlement-hospital-transit-30min-share --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric rural-settlement-hospital-transit-30min-share --src-dir /tmp/stats47-source-files --write-local --out /tmp/rural-settlement-hospital-transit-30min-share.json"
      }
    },
    "displayName": "農林水産省「農業集落カード（地域指標データ）」生活関連施設までの所要時間",
    "url": "https://www.maff.go.jp/j/tokei/census/shuraku_data/index.html"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2025,
    "to": 2025
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "agriculture-forestry-census",
  "isActive": false,
};
