import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pharmacySundayOpeningRegisteredPer100k: MetricConfig = {
  "key": "pharmacy-sunday-opening-registered-per-100k",
  "title": "日曜に開店時間を登録している薬局数",
  "subtitle": "人口10万人当たり",
  "denominator": { "kind": "population", "per": 100000 },
  "unit": "施設",
  "category": "socialsecurity",
  "note": "医療情報ネットに登録された薬局のうち、営業日（日曜）が「開店」の薬局を都道府県別に数え、人口10万人当たりに換算した値。隔週など一部の週だけ開く薬局を含む。営業日の欄が空欄の薬局1,101件（全国61,398件のうち）は、開いているか不明なので数えていない。薬局数は2026年6月1日時点、人口は2025年で、1年の差がある。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "医療情報ネット 薬局票",
        "url": "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryou/newpage_43373.html",
        "license": "公共データ利用規約（第1.0版） (https://www.digital.go.jp/resources/open_data/public_data_license_v1.0)。出典を明記しstats47が抽出・集計。"
      },
      "description": "医療情報ネットに登録された薬局のうち、営業日（日曜）が「開店」の薬局を都道府県別に数え、人口10万人当たりに換算した値。隔週など一部の週だけ開く薬局を含む。営業日の欄が空欄の薬局1,101件（全国61,398件のうち）は、開いているか不明なので数えていない。薬局数は2026年6月1日時点、人口は2025年で、1年の差がある。",
      "provenance": {
        "openData": {
          "datasetId": "mhlw-medical-pharmacies",
          "version": "2026-06-01",
          "table": "pharmacy-count-by-sunday-business",
          "candidate": {
            "metricKey": "pharmacy-sunday-opening-registered-per-100k",
            "channel": "prefecture-ranking"
          }
        },
        "publicationIndexUrl": "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryou/newpage_43373.html",
        "url": "https://www.mhlw.go.jp/content/11121000/05_pharmacy_20260601.csv.zip",
        "table": "pharmacy-count-by-sunday-business",
        "valueColumn": "営業日（日）=1",
        "dataYear": "2026年6月1日",
        "accessedAt": "2026-12-22",
        "extraction": "非公開R2の原本manifestと全原本をSHA-256照合して復元し、fetch recipeで正規化。展開の台帳 open-data.expansion の該当候補のslice・aggregation・denominatorTimeで47県を集計。stats47による加工。",
        "verification": "台帳のverification（表SHA-256・選択47行・47県・値域1.1792128361247922〜5.969268558764704施設/10万人）と照合。分母の公開R2観測値もSHA-256と2025年の地域・単位を照合。",
        "restore": "node packages/ops/src/open-data/ingest-metric.mjs --metric pharmacy-sunday-opening-registered-per-100k --write-local --out /tmp/pharmacy-sunday-opening-registered-per-100k.json（CIは非公開R2から復元。手元の原本を使う場合は --local-source を追加）"
      }
    },
    "displayName": "厚生労働省「医療情報ネット 薬局票」",
    "url": "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryou/newpage_43373.html"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2026,
    "to": 2026
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "薬局が都道府県へ報告した施設情報の登録を集計したもので、独立した統計調査ではない。",
  "isActive": false
};
