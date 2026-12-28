import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dentalClinicSundayHoursRegisteredPer100k: MetricConfig = {
  "key": "dental-clinic-sunday-hours-registered-per-100k",
  "title": "日曜の診療時間を登録した歯科診療所数",
  "subtitle": "人口10万人当たり",
  "denominator": {
    "kind": "population",
    "per": 100000
  },
  "unit": "施設",
  "category": "socialsecurity",
  "description": "日曜の診療時間を医療情報ネットに登録している歯科診療所の、人口10万人当たりの数。",
  "note": "日曜の診療開始と終了の時刻を登録した歯科診療所を都道府県別に数え、人口10万人当たりに換算した値。隔週など一部の週だけ診療する施設を含む。診療時間を1つも登録していない施設857件（全国54,637件のうち）は不明で、日曜に診療しないとはみなしていない。登録していない施設の割合は県で差があり、最大25.9%。施設は2026年6月1日時点、人口は2025年。",
  "source": {
    "kind": "external",
    "fetcherKey": "manual",
    "config": {
      "source": {
        "name": "厚生労働省「医療情報ネット（ナビイ）」オープンデータ",
        "url": "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryou/newpage_43373.html",
        "license": "公共データ利用規約（第1.0版）(https://www.digital.go.jp/resources/open_data/public_data_license_v1.0)。出典を明記しstats47が抽出・集計。"
      },
      "description": "医療情報ネットの診療科・診療時間票に、日曜の診療開始と終了の時刻がある歯科診療所の数（00:00〜00:00は除く）を、総人口で割った値。",
      "provenance": {
        "publicationIndexUrl": "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryou/newpage_43373.html",
        "url": "https://www.mhlw.go.jp/content/11121000/03-2_dental_speciality_hours_20260601.csv.zip",
        "table": "03-1_dental_facility_info_20260601.csv / 03-2_dental_speciality_hours_20260601.csv",
        "valueColumn": "日_診療開始時間・日_診療終了時間（施設IDで重複を除く）",
        "dataYear": "2026年6月1日時点",
        "accessedAt": "2026-12-24",
        "extraction": "施設票と診療時間票を施設IDで結合し、都道府県コード別に数えて総人口（2025年）で割る（packages/ops/src/open-data/ingest-source-files.mjs）。施設票のSHA-256は1585ea00b981df8c32d93850b2321a27053b8a9af3d46afc18df11af1f022727、診療時間票は37ba1e33312a6febb9998172e16006047b19afcca5961d34e85f59945878a507。",
        "verification": "全国は54,637施設のうち6,457施設。施設票の「日曜に毎週休診でない」印は5,655施設で、5,111施設が両方に当たる。2つの欄は一致せず、47県の相関係数は0.987。",
        "restore": "node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric dental-clinic-sunday-hours-registered-per-100k --download /tmp/stats47-source-files && node --import tsx packages/ops/src/open-data/ingest-source-files.mjs --metric dental-clinic-sunday-hours-registered-per-100k --src-dir /tmp/stats47-source-files --write-local --out /tmp/dental-clinic-sunday-hours-registered-per-100k.json"
      }
    },
    "displayName": "厚生労働省「医療情報ネット（ナビイ）」オープンデータ",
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
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "医療情報ネットは医療機関の届出を公開する制度で、統計調査ではない",
  "isActive": true,
};
